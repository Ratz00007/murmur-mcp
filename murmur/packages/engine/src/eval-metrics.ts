// eval-metrics.ts — canonical recall metric for the measurement wedge.
//
// Single source of truth for recall@k over a frozen answer key. Both the
// benchmark harness (`bench/lib/eval-harness.mjs`) and the scorecard surface
// (`eval-scorecard.ts`) consume this module, so a given (key, matches) pair
// yields byte-identical numbers everywhere. No LLM is called and no I/O is
// performed here: every function is pure arithmetic over two plain inputs.

/** A theme entry in a frozen key case. Only `id` matters to the metric. */
export interface KeyTheme {
  id: string;
  [extra: string]: unknown;
}

/** A case in a frozen answer key. */
export interface KeyCase {
  case: string;
  themes?: KeyTheme[];
  [extra: string]: unknown;
}

/** A frozen answer key: an ordered list of cases, each with key themes. */
export interface EvalKey {
  cases: KeyCase[];
  [extra: string]: unknown;
}

/** Per-theme 1-based match rank, or null when unmatched. */
export type ThemeRanks = Record<string, number | null>;

/** A matches document: case name -> themeId -> rank|null. */
export type MatchesDocument = Record<string, ThemeRanks>;

/** Normalised lookup: case -> (themeId -> rank|null). */
export type NormalisedMatches = Map<string, Map<string, number | null>>;

/** The two accepted shapes for a per-case rank map. */
export type RankLookup = Map<string, number | null> | ThemeRanks;

export interface CaseScore {
  case: string;
  recallAt5: number;
  recallAt10: number;
  matched: string[];
  unmatched: string[];
}

export interface MetricsSummary {
  meanRecallAt5: number;
  meanRecallAt10: number;
  nCases: number;
  keyThemesTotal: number;
}

export interface MetricsDocument {
  cases: CaseScore[];
  summary: MetricsSummary;
}

/** Round to 2 decimals without binary float noise (0.520833 -> 0.52). */
export function round2(x: number): number {
  return Math.round((x + Number.EPSILON) * 100) / 100;
}

/**
 * Fraction of themes whose rank is an integer in [1, k]. `ranks` is the full
 * per-theme rank list for one case (nulls included), so the denominator is the
 * case's key-theme count even when nothing matched.
 */
export function recallAtK(ranks: readonly (number | null)[], k: number): number {
  if (!Array.isArray(ranks) || ranks.length === 0) return 0;
  let hits = 0;
  for (const r of ranks) {
    if (typeof r === "number" && Number.isInteger(r) && r >= 1 && r <= k) hits++;
  }
  return hits / ranks.length;
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/**
 * Validate a matches document against the key and return a normalised
 * Map<caseName, Map<themeId, rank|null>>. Throws on any id absent from the key
 * and on any malformed rank, rather than silently coercing it to a number.
 */
export function validateMatches(
  key: EvalKey,
  matches: MatchesDocument
): NormalisedMatches {
  if (!isPlainObject(key) || !Array.isArray(key.cases)) {
    throw new Error("key must be an object with a cases[] array");
  }
  if (!isPlainObject(matches)) {
    throw new Error("matches must be an object keyed by case name");
  }

  const keyCases = new Map<string, Set<string>>(); // case -> Set(themeId)
  for (const c of key.cases) {
    if (!c || typeof c.case !== "string") throw new Error("key case missing .case");
    const ids = new Set((c.themes ?? []).map((t) => t && t.id));
    keyCases.set(c.case, ids);
  }

  const normalised: NormalisedMatches = new Map();
  for (const [caseName, themeMap] of Object.entries(matches)) {
    if (!keyCases.has(caseName)) {
      throw new Error(`unknown case "${caseName}" in matches (not present in key)`);
    }
    if (!isPlainObject(themeMap)) {
      throw new Error(`matches["${caseName}"] must be an object keyed by themeId`);
    }
    const keyIds = keyCases.get(caseName);
    const ranks = new Map<string, number | null>();
    for (const [themeId, rawRank] of Object.entries(themeMap)) {
      if (!keyIds?.has(themeId)) {
        throw new Error(
          `unknown theme "${themeId}" in matches for case "${caseName}" (not present in key)`
        );
      }
      if (
        rawRank !== null &&
        (typeof rawRank !== "number" || !Number.isInteger(rawRank) || rawRank < 1)
      ) {
        throw new Error(
          `invalid rank for "${caseName}/${themeId}": expected an integer >= 1 or null, got ${JSON.stringify(rawRank)}`
        );
      }
      ranks.set(themeId, rawRank);
    }
    normalised.set(caseName, ranks);
  }
  return normalised;
}

/** Accept either the normalised Map or a plain {themeId: rank} object. */
export function lookupRank(ranks: RankLookup, id: string): number | null {
  if (ranks instanceof Map) return ranks.has(id) ? (ranks.get(id) ?? null) : null;
  if (isPlainObject(ranks)) {
    return Object.hasOwn(ranks, id) ? (ranks[id] as number | null) : null;
  }
  return null;
}

/**
 * Score one key case. `ranks` maps themeId -> rankMatched|null for that case
 * (a missing theme is treated as unmatched, i.e. null).
 */
export function scoreCase(
  caseEntry: KeyCase,
  ranks: RankLookup = new Map()
): CaseScore {
  const themes = caseEntry.themes ?? [];
  const themeIds = themes.map((t) => t.id);
  const rankList = themeIds.map((id) => lookupRank(ranks, id));
  const matched: string[] = [];
  const unmatched: string[] = [];
  themeIds.forEach((id, i) => {
    (rankList[i] !== null ? matched : unmatched).push(id);
  });
  return {
    case: caseEntry.case,
    recallAt5: round2(recallAtK(rankList, 5)),
    recallAt10: round2(recallAtK(rankList, 10)),
    matched,
    unmatched: themeIds.filter((id) => !matched.includes(id)),
  };
}

/**
 * Compute the metric document body (cases + summary) from a key and a matches
 * document. Validation runs first, so an unknown id throws before any scoring.
 */
export function computeMetrics(
  key: EvalKey,
  matches: MatchesDocument
): MetricsDocument {
  const normalised = validateMatches(key, matches);

  const cases = key.cases.map((c) =>
    scoreCase(c, normalised.get(c.case) ?? new Map())
  );

  const nCases = cases.length;
  const keyThemesTotal = key.cases.reduce((n, c) => n + (c.themes?.length ?? 0), 0);
  const mean = (sel: (c: CaseScore) => number): number =>
    nCases === 0 ? 0 : round2(cases.reduce((s, c) => s + sel(c), 0) / nCases);

  return {
    cases,
    summary: {
      meanRecallAt5: mean((c) => c.recallAt5),
      meanRecallAt10: mean((c) => c.recallAt10),
      nCases,
      keyThemesTotal,
    },
  };
}
