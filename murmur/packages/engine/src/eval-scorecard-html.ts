// eval-scorecard-html.ts — dependency-free HTML renderer for the scorecard.
//
// Emits a complete, self-contained document (inline CSS + SVG bars) so it can
// be written to disk and opened directly. No template engine, no DOM, no
// network: every interpolated value is escaped, because case ids come from a
// key file an operator controls.

import type { Scorecard, ScorecardCase } from "./eval-scorecard.js";

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Escape a value for safe interpolation into HTML text or attributes. */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => ESCAPES[ch] ?? ch);
}

function renderCase(c: ScorecardCase): string {
  const at5 = String(c.widthPct);
  const at10 = String(Math.round(c.recallAt10 * 100));
  const label = `recall@5 ${at5}%`;
  return `    <li class="case" data-case="${escapeHtml(c.case)}" data-recall-at5="${c.recallAt5}">
      <div class="case-head">
        <span class="case-id">${escapeHtml(c.case)}</span>
        <span class="case-metrics">recall@5 ${at5}% &middot; recall@10 ${at10}%</span>
      </div>
      <svg class="bar" viewBox="0 0 100 8" preserveAspectRatio="none" role="img" aria-label="${escapeHtml(label)}">
        <rect class="bar-fill" x="0" y="0" width="${at5}%" height="8"></rect>
      </svg>
    </li>`;
}

/**
 * Render a scorecard as a standalone HTML document. The bar width on every
 * row is exactly `recallAt5 * 100` percent.
 */
export function renderScorecardHtml(scorecard: Scorecard): string {
  const rows = scorecard.cases.map(renderCase).join("\n");
  const { meanRecallAt5, meanRecallAt10, nCases, keyThemesTotal } = scorecard.summary;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(scorecard.title)}</title>
<style>
  :root { color-scheme: light dark; }
  body { font: 15px/1.5 system-ui, sans-serif; margin: 0; background: #0f1115; color: #e6e6e6; }
  main { max-width: 720px; margin: 0 auto; padding: 2rem 1.25rem 3rem; }
  h1 { font-size: 1.4rem; margin: 0 0 .25rem; }
  .caption { margin: 0 0 1.5rem; color: #9aa4b2; font-size: .9rem; }
  .cases { list-style: none; margin: 0; padding: 0; display: grid; gap: 1rem; }
  .case { background: #171a21; border: 1px solid #262b36; border-radius: 8px; padding: .85rem 1rem; }
  .case-head { display: flex; justify-content: space-between; gap: 1rem; margin-bottom: .5rem; }
  .case-id { font-weight: 600; }
  .case-metrics { color: #9aa4b2; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .bar { display: block; width: 100%; height: 8px; background: #262b36; border-radius: 4px; overflow: hidden; }
  .bar-fill { fill: #5b9dff; }
  .summary { margin-top: 1.5rem; color: #9aa4b2; font-size: .9rem; }
</style>
</head>
<body>
<main class="scorecard">
<h1>${escapeHtml(scorecard.title)}</h1>
<p class="caption">${escapeHtml(scorecard.caption)}</p>
<ul class="cases">
${rows}
</ul>
<p class="summary">mean recall@5 ${meanRecallAt5} &middot; mean recall@10 ${meanRecallAt10} &middot; ${nCases} cases &middot; ${keyThemesTotal} key themes</p>
</main>
</body>
</html>
`;
}
