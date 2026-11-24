/**
 * Scorecard surface — unit tests.
 *
 * The measurement wedge needs a surface that shows, per frozen-key case, how
 * much of the answer a submission recalled. These tests pin two things:
 *
 *   1. `computeScorecard` reproduces the exact arithmetic of the benchmark
 *      harness (`bench/lib/eval-harness.mjs`) — same recall@k formula, same
 *      rounding — because both consume the single shared metric module
 *      `packages/engine/src/eval-metrics.ts`.
 *   2. `renderScorecardHtml` emits a self-contained HTML document: a title,
 *      one row per case id, a horizontal bar whose width is proportional to
 *      recall@5, and the blinding caption.
 *
 * The synthetic key below is deliberately tiny and not the real corpus, so the
 * expected numbers are hand-computed rather than read back from a fixture.
 */
import { describe, expect, it } from "vitest";
import { computeScorecard } from "../../packages/engine/src/eval-scorecard.js";
import { renderScorecardHtml } from "../../packages/engine/src/eval-scorecard-html.js";
import { computeMetrics } from "../../packages/engine/src/eval-metrics.js";

// 4 cases x 2-3 themes. Hand-computed expectations:
//   case-a: ranks [1, 7]        -> @5 1/2 = 0.5,  @10 2/2 = 1
//   case-b: ranks [3, 4]        -> @5 2/2 = 1,    @10 2/2 = 1
//   case-c: ranks [null]        -> @5 0,          @10 0
//   case-d: ranks [2, null, null] -> @5 1/3 = 0.33, @10 1/3 = 0.33
//   mean@5  = (0.5 + 1 + 0 + 0.33) / 4 = 0.4575 -> 0.46
//   mean@10 = (1 + 1 + 0 + 0.33) / 4   = 0.5825 -> 0.58
const KEY = {
  protocol: "SYNTHETIC-1",
  frozen: "2026-11-24",
  cases: [
    { case: "case-a", themes: [{ id: "t1" }, { id: "t2" }] },
    { case: "case-b", themes: [{ id: "t3" }, { id: "t4" }] },
    { case: "case-c", themes: [{ id: "t5" }] },
    { case: "case-d", themes: [{ id: "t6" }, { id: "t7" }, { id: "t8" }] },
  ],
};

const MATCHES = {
  "case-a": { t1: 1, t2: 7 },
  "case-b": { t3: 3, t4: 4 },
  "case-c": { t5: null },
  "case-d": { t6: 2, t7: null, t8: null },
};

describe("computeScorecard", () => {
  it("reproduces the harness metric definition on a synthetic key", () => {
    const sc = computeScorecard(KEY, MATCHES);

    expect(sc.cases.map((c) => c.case)).toEqual([
      "case-a",
      "case-b",
      "case-c",
      "case-d",
    ]);
    expect(sc.cases[0]).toMatchObject({
      recallAt5: 0.5,
      recallAt10: 1,
      matched: ["t1", "t2"],
      unmatched: [],
    });
    expect(sc.cases[1]).toMatchObject({
      recallAt5: 1,
      recallAt10: 1,
      matched: ["t3", "t4"],
      unmatched: [],
    });
    expect(sc.cases[2]).toMatchObject({
      recallAt5: 0,
      recallAt10: 0,
      matched: [],
      unmatched: ["t5"],
    });
    expect(sc.cases[3]).toMatchObject({
      recallAt5: 0.33,
      recallAt10: 0.33,
      matched: ["t6"],
      unmatched: ["t7", "t8"],
    });
    expect(sc.summary).toEqual({
      meanRecallAt5: 0.46,
      meanRecallAt10: 0.58,
      nCases: 4,
      keyThemesTotal: 8,
    });
  });

  it("derives each bar width as recall@5 * 100", () => {
    const sc = computeScorecard(KEY, MATCHES);
    expect(sc.cases.map((c) => c.widthPct)).toEqual([50, 100, 0, 33]);
  });

  it("is exactly the shared metric document plus presentation fields", () => {
    // One source of truth: the scorecard's numbers come from the same module
    // the bench harness consumes, not a second copy of the formula.
    const sc = computeScorecard(KEY, MATCHES);
    const metrics = computeMetrics(KEY, MATCHES);
    const { widthPct: _ignored, ...first } = sc.cases[0];
    expect(first).toEqual(metrics.cases[0]);
    expect(sc.cases.map(({ widthPct: _w, ...rest }) => rest)).toEqual(
      metrics.cases
    );
    expect(sc.summary).toEqual(metrics.summary);
  });
});

describe("renderScorecardHtml", () => {
  it("contains the title, every case id, an svg bar per case, and the caption", () => {
    const html = renderScorecardHtml(computeScorecard(KEY, MATCHES));

    expect(html).toContain("<title>");
    expect(html).toContain("SYNTHETIC-1");
    for (const c of KEY.cases) {
      expect(html).toContain(c.case);
    }
    expect(html).toContain("<svg");
    expect(html).toContain("bar-fill");
    expect(html).toContain("blind semantic match vs frozen key");
  });

  it("sizes each bar proportionally to recall@5", () => {
    const html = renderScorecardHtml(computeScorecard(KEY, MATCHES));
    const widths = [...html.matchAll(/<rect[^>]*width="([\d.]+)%"/g)].map((m) =>
      Number(m[1])
    );

    expect(widths).toEqual([50, 100, 0, 33]);
    expect(widths).toHaveLength(KEY.cases.length);
    // Monotone in recall: full recall is the widest, zero recall is empty,
    // and the partial case is narrower than the half-recall case.
    expect(widths[1]).toBeGreaterThan(widths[0]);
    expect(widths[0]).toBeGreaterThan(widths[3]);
    expect(widths[3]).toBeGreaterThan(widths[2]);
  });

  it("escapes untrusted case ids instead of injecting markup", () => {
    const hostileId = 'a<b>&"c';
    const sc = computeScorecard(
      { cases: [{ case: hostileId, themes: [{ id: "t" }] }] },
      { [hostileId]: { t: 1 } }
    );
    const html = renderScorecardHtml(sc);

    expect(html).not.toContain("<b>");
    expect(html).toContain("&lt;b&gt;");
    expect(html).toContain("&amp;&quot;c");
  });
});
