// eval-scorecard.ts — per-case recall scorecard for the measurement wedge.
//
// Presentation-facing layer over the canonical metric module: it takes the
// same (key, matches) pair the bench harness scores and returns the data the
// HTML renderer draws. It deliberately contains no arithmetic of its own —
// recall@5/@10 come from `computeMetrics`, so the scorecard cannot drift from
// the benchmark.

import { computeMetrics } from "./eval-metrics.js";
import type {
  CaseScore,
  EvalKey,
  MatchesDocument,
  MetricsSummary,
} from "./eval-metrics.js";

/** One rendered case row: the metric fields plus the bar width in percent. */
export interface ScorecardCase extends CaseScore {
  /** Horizontal bar width, always equal to recallAt5 * 100. */
  widthPct: number;
}

export interface Scorecard {
  title: string;
  caption: string;
  cases: ScorecardCase[];
  summary: MetricsSummary;
}

/** Fixed blinding statement shown under the title. */
export const SCORECARD_CAPTION = "blind semantic match vs frozen key";

/** Recall is a 0..1 fraction; bars are drawn as whole percents. */
function toPercent(recall: number): number {
  return Math.round(recall * 100);
}

/**
 * Build a scorecard from a frozen key and a reviewer's matches document.
 * Throws on unknown ids or malformed ranks (via `computeMetrics`) rather than
 * scoring a partial document.
 */
export function computeScorecard(
  key: EvalKey,
  matches: MatchesDocument
): Scorecard {
  const { cases, summary } = computeMetrics(key, matches);
  const protocol =
    typeof key.protocol === "string" && key.protocol.length > 0
      ? key.protocol
      : null;

  return {
    title: protocol ? `${protocol} — Evaluation scorecard` : "Evaluation scorecard",
    caption: SCORECARD_CAPTION,
    cases: cases.map((c) => ({ ...c, widthPct: toPercent(c.recallAt5) })),
    summary,
  };
}
