/**
 * Real-data persona seeding from the Historical Backlash Corpus.
 *
 * Deterministically derives an applyPersonas-compatible population from
 * corpus cases: each persona is anchored on a real objection claim (or a
 * timeline headline / migration destination when more personas are requested
 * than there are objections). The focal stance (first stance pair, toward
 * the case vendor) blends objection severity with the case's timeline
 * sentiment, jittered by mulberry32(seed). A fixed share of personas are
 * sampled into the undecided middle (|focal stance| < 0.2).
 *
 * Near-identical source claims are removed with token cosine similarity, so
 * no two emitted personas carry claim bios above the cosine threshold.
 * Template prefixes ("Ok hear me out", ...) are stripped from every claim.
 */
import { ARCHETYPES } from "../personas.js";
import type { Platform, Traits } from "../types.js";
import { mulberry32 } from "../util/rng.js";
import { clamp, round2Safe, tokens } from "../util/text.js";
import type { HistoricalBacklashCase } from "./corpus/types.js";

/** Prefixes banned from seeded bios/claims (stripped, never emitted). */
export const TEMPLATE_PREFIXES = [
  "Ok hear me out",
  "Unpopular opinion",
  "Hot take",
  "PSA:",
] as const;

const PREFIXES_LOWER = TEMPLATE_PREFIXES.map((p) => p.toLowerCase());

/** Strip any leading template prefix (repeatedly, case-insensitive). */
export function stripTemplatePrefix(text: string): string {
  let out = text;
  for (;;) {
    const trimmed = out.trimStart();
    const lower = trimmed.toLowerCase();
    const hit = PREFIXES_LOWER.find((p) => lower.startsWith(p));
    if (!hit) return trimmed;
    out = trimmed
      .slice(hit.length)
      .replace(/^[\s:;,.\u2014\u2013-]+/, "")
      .trimStart();
  }
}

/** Term-frequency map over content tokens (stopwords removed). */
function termFreq(text: string): Map<string, number> {
  const freq = new Map<string, number>();
  for (const t of tokens(text)) freq.set(t, (freq.get(t) ?? 0) + 1);
  return freq;
}

/** Token cosine similarity of two texts (or token/text arrays). */
export function cosineSim(
  a: string | readonly string[],
  b: string | readonly string[],
): number {
  const fa = termFreq(typeof a === "string" ? a : a.join(" "));
  const fb = termFreq(typeof b === "string" ? b : b.join(" "));
  if (fa.size === 0 || fb.size === 0) return 0;
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (const [t, v] of fa) {
    na += v * v;
    const w = fb.get(t);
    if (w !== undefined) dot += v * w;
  }
  for (const v of fb.values()) nb += v * v;
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

/**
 * Greedy first-wins dedup: keep an item only when its text scores strictly
 * below `threshold` cosine against every already-kept item.
 */
export function dedupeByCosine<T>(
  items: readonly T[],
  textOf: (item: T) => string,
  threshold = 0.85,
): T[] {
  const kept: T[] = [];
  const keptFreq: Map<string, number>[] = [];
  for (const item of items) {
    const freq = termFreq(textOf(item));
    let duplicate = false;
    for (const other of keptFreq) {
      let dot = 0;
      let na = 0;
      let nb = 0;
      for (const [t, v] of freq) {
        na += v * v;
        const w = other.get(t);
        if (w !== undefined) dot += v * w;
      }
      for (const v of other.values()) nb += v * v;
      const sim =
        na === 0 || nb === 0 ? 0 : dot / (Math.sqrt(na) * Math.sqrt(nb));
      if (sim >= threshold) {
        duplicate = true;
        break;
      }
    }
    if (!duplicate) {
      kept.push(item);
      keptFreq.push(freq);
    }
  }
  return kept;
}

export interface SeededPersona {
  name: string;
  handle: string;
  archetype: string;
  bio: string;
  traits: Traits;
  /** [entityName, stance -1..1][] pairs; first pair is the focal vendor. */
  stances: [string, number][];
  platform: Platform;
  activity: number;
}

export interface SeedFromCorpusResult {
  personas: SeededPersona[];
}

export interface SeedFromCorpusOpts {
  seed?: number;
  count?: number;
  undecidedFraction?: number;
  dedupeThreshold?: number;
}

type SourceKind = "objection" | "timeline" | "migration";

interface Source {
  kind: SourceKind;
  caseIdx: number;
  text: string;
  vendor: string;
  severity?: number;
  sentiment?: number;
  competitor?: string;
  inflowShare?: number;
}

const FIRST_NAMES = [
  "Maya", "Jonas", "Priya", "Tomas", "Ines", "Kwame", "Lena", "Ravi",
  "Sofia", "Dmitri", "Aiko", "Omar", "Freya", "Mateo", "Zara", "Felix",
  "Nadia", "Bram", "Yuki", "Carlos",
] as const;

const LAST_NAMES = [
  "Chen", "Novak", "Sharma", "Hobbs", "Moreau", "Osei", "Kowalski", "Iyer",
  "Rossi", "Petrov", "Tanaka", "Haddad", "Lindqvist", "Garcia", "Ahmed",
  "Weber", "Ali", "de Vries", "Sato", "Mendes",
] as const;

function archetypeNames(): string[] {
  return ARCHETYPES.map((a) => a.name);
}

function pickArchetype(rng: () => number, kind: SourceKind, severity?: number): string {
  const names = archetypeNames();
  const has = (n: string) => names.includes(n);
  let pool: string[] = names;
  if (kind === "objection" && severity !== undefined && severity >= 9) {
    pool = ["power user", "passionate advocate"].filter(has);
  } else if (kind === "objection") {
    pool = ["pragmatic skeptic", "power user", "industry professional"].filter(has);
  } else if (kind === "timeline") {
    pool = ["casual scroller", "power user"].filter(has);
  } else {
    pool = ["industry professional", "pragmatic skeptic"].filter(has);
  }
  if (pool.length === 0) pool = names;
  return pool[Math.floor(rng() * pool.length)];
}

function mean(values: number[]): number {
  return values.length === 0 ? 0 : values.reduce((s, v) => s + v, 0) / values.length;
}

function shuffleIdx(rng: () => number, n: number): number[] {
  const idx = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx;
}

/**
 * Number of undecided personas: round(count * target), clamped into the
 * feasible integer range for [0.15, 0.30] whenever one exists (count >= 4).
 */
function undecidedCount(count: number, target: number): number {
  if (count <= 0) return 0;
  const t = clamp(target, 0, 1);
  let n = Math.round(count * t);
  const lo = Math.ceil(0.15 * count - 1e-9);
  const hi = Math.floor(0.3 * count + 1e-9);
  if (lo <= hi) n = Math.min(hi, Math.max(lo, n));
  return Math.min(count, Math.max(0, n));
}

export function seedPersonasFromCorpus(
  cases: readonly HistoricalBacklashCase[],
  opts: SeedFromCorpusOpts = {},
): SeedFromCorpusResult {
  const rng = mulberry32(opts.seed ?? 42);
  const threshold = opts.dedupeThreshold ?? 0.85;

  // --- Source pool in input order: objections, then timeline, then churn.
  const pool: Source[] = [];
  cases.forEach((c, caseIdx) => {
    for (const o of c.objections) {
      pool.push({
        kind: "objection",
        caseIdx,
        text: stripTemplatePrefix(o.claim),
        vendor: c.vendor,
        severity: o.severity,
      });
    }
    for (const tl of c.timeline) {
      if (tl.stage === "outrage" || tl.stage === "boycott") {
        pool.push({
          kind: "timeline",
          caseIdx,
          text: stripTemplatePrefix(tl.headline),
          vendor: c.vendor,
          sentiment: tl.sentimentScore,
        });
      }
    }
    for (const d of c.churnImpact.primaryMigrationDestinations) {
      pool.push({
        kind: "migration",
        caseIdx,
        text: stripTemplatePrefix(`${c.vendor} churn flows to ${d.competitor}`),
        vendor: c.vendor,
        competitor: d.competitor,
        inflowShare: d.inflowShare,
      });
    }
  });
  const sources = dedupeByCosine(pool, (s) => s.text, threshold);
  if (sources.length === 0) return { personas: [] };

  const objections = sources.filter((s) => s.kind === "objection");
  const extras = sources.filter((s) => s.kind !== "objection");
  const requested = opts.count ?? objections.length;
  const count = Math.max(
    0,
    Math.min(Math.floor(requested), sources.length),
  );
  if (count === 0) return { personas: [] };

  // Selection: rng shuffle within tiers, objections first, then restore the
  // pool's original (case, source) order for a stable reading order.
  const chosenIdx = new Set<number>();
  const takeFrom = (tier: Source[], need: number) => {
    if (need <= 0 || tier.length === 0) return;
    if (need >= tier.length) {
      for (const s of tier) chosenIdx.add(sources.indexOf(s));
      return;
    }
    for (const i of shuffleIdx(rng, tier.length).slice(0, need)) {
      chosenIdx.add(sources.indexOf(tier[i]));
    }
  };
  takeFrom(objections, Math.min(count, objections.length));
  if (chosenIdx.size < count) {
    takeFrom(extras, count - chosenIdx.size);
  }
  const selected = sources.filter((_, i) => chosenIdx.has(i));

  const caseAvgSentiment = cases.map((c) =>
    mean(c.timeline.map((t) => t.sentimentScore)),
  );
  const caseTopCompetitor = cases.map((c) => {
    let best: { competitor: string; inflowShare: number } | undefined;
    for (const d of c.churnImpact.primaryMigrationDestinations) {
      if (!best || d.inflowShare > best.inflowShare) best = d;
    }
    return best;
  });

  const usedHandles = new Set<string>();
  const personas: SeededPersona[] = selected.map((src) => {
    const avgSent = caseAvgSentiment[src.caseIdx];
    const top = caseTopCompetitor[src.caseIdx];

    let focal: number;
    if (src.kind === "objection") {
      const severityNorm = clamp((src.severity ?? 5) / 10, 0, 1);
      const base = -(0.35 + 0.5 * severityNorm);
      focal = clamp(0.7 * base + 0.3 * avgSent + (rng() - 0.5) * 0.16, -1, 1);
    } else if (src.kind === "timeline") {
      focal = clamp((src.sentiment ?? avgSent) * 0.9 + (rng() - 0.5) * 0.1, -1, 1);
    } else {
      focal = clamp(avgSent * 0.8 + (rng() - 0.5) * 0.12, -1, 1);
    }

    const stances: [string, number][] = [
      [src.vendor, round2Safe(focal)],
    ];
    const competitor =
      src.kind === "migration" && src.competitor
        ? { name: src.competitor, share: src.inflowShare ?? 0.3 }
        : top
          ? { name: top.competitor, share: top.inflowShare }
          : undefined;
    if (competitor && competitor.name !== src.vendor) {
      const good = clamp(
        0.25 + 0.55 * competitor.share + (rng() - 0.5) * 0.12,
        -1,
        1,
      );
      stances.push([competitor.name, round2Safe(good)]);
    }

    const first = FIRST_NAMES[Math.floor(rng() * FIRST_NAMES.length)];
    const last = LAST_NAMES[Math.floor(rng() * LAST_NAMES.length)];
    const name = `${first} ${last}`;
    const platformRoll = rng();
    const platform: Platform =
      platformRoll < 0.4 ? "twitter" : platformRoll < 0.8 ? "reddit" : "both";
    const baseHandle = `${first.toLowerCase()}_${last.toLowerCase().replace(/[^a-z]/g, "")}`;
    let handle = platform === "reddit" ? `u/${baseHandle}` : `@${baseHandle}`;
    let suffix = 2;
    while (usedHandles.has(handle.toLowerCase())) {
      handle = platform === "reddit" ? `u/${baseHandle}${suffix}` : `@${baseHandle}${suffix}`;
      suffix += 1;
    }
    usedHandles.add(handle.toLowerCase());

    const sevBoost =
      src.kind === "objection" ? 0.05 * (src.severity ?? 5) : 0.1;
    const activity = round2Safe(clamp(0.2 + sevBoost + rng() * 0.5, 0.05, 1));

    return {
      name,
      handle,
      archetype: pickArchetype(rng, src.kind, src.severity),
      bio: src.text,
      traits: {
        openness: round2Safe(rng()),
        conscientiousness: round2Safe(rng()),
        extraversion: round2Safe(rng()),
        agreeableness: round2Safe(rng()),
        emotionalStability: round2Safe(rng()),
      },
      stances,
      platform,
      activity,
    };
  });

  // Undecided middle: rng-shuffled selection, focal stance forced near zero.
  const nUndecided = undecidedCount(
    personas.length,
    opts.undecidedFraction ?? 0.22,
  );
  if (nUndecided > 0) {
    for (const i of shuffleIdx(rng, personas.length).slice(0, nUndecided)) {
      const p = personas[i];
      p.stances[0] = [p.stances[0][0], round2Safe((rng() * 2 - 1) * 0.18)];
    }
  }

  // Final dedup guard on the emitted claim bios.
  return { personas: dedupeByCosine(personas, (p) => p.bio, threshold) };
}
