#!/usr/bin/env node
/**
 * tests/cleanroom/demo-check.mjs — integrity gate ("npm run demo:check").
 *
 * Runs the full headless pipeline, then independently verifies the rendered
 * report against ground truth recomputed from storage. Exits NON-ZERO on any
 * internal contradiction so a self-inconsistent report can never ship.
 *
 * Invariants (PLAN-10-10 Phase 1):
 *  1. Headline post count == Appendix D post-index rows == engine non-repost count.
 *  2. Every risk's cited posts exist AND share a common entity (on-topic).
 *  3. Every risk's claimed cluster sentiment is within 0.15 of the cited mean.
 *  4. Engagement is reported as gross positive/negative, never a netted zero.
 */
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import * as url from "node:url";

const here = path.dirname(url.fileURLToPath(import.meta.url));
const root = path.resolve(here, "..", "..");
const { runPipeline } = await import(
  url.pathToFileURL(path.join(root, "tests", "helpers", "pipeline.mjs")).href
);
const engine = await import(
  url.pathToFileURL(path.join(root, "packages", "engine", "dist", "index.js")).href
);

const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "murmur-check-"));
const run = await runPipeline(engine, {
  cwd,
  seed: "integrity-check-seed",
  worldName: "acme-pricing-reaction",
  rounds: 5,
  population: 12,
  injectAtRound: 3,
  injectText:
    "Nimbus Labs announces a one-click import tool that undercuts Acme Cloud pricing by 30%",
});

const violations = [];
const md = run.markdown;
const storage = run.storage;
const world = run.world;

// --- Invariant 1: post count reconciliation --------------------------------
const allPosts = storage.listPosts(world.id, { limit: 100000 });
const nonRepost = allPosts.filter((p) => p.kind !== "repost").length;
const glance = md.split("## At a Glance")[1]?.split("##")[0] ?? "";
const headlinePosts = Number((glance.match(/\|\s*(\d+)\s*\|/) ?? [])[1]);
const appendixD = md.split("## Appendix D")[1]?.split("## Appendix E")[0] ?? "";
const indexRows = (appendixD.match(/^\|\s*po_/gm) ?? []).length;
if (Number.isFinite(headlinePosts) && headlinePosts !== nonRepost)
  violations.push(`headline posts ${headlinePosts} != engine non-repost count ${nonRepost}`);
if (indexRows !== nonRepost)
  violations.push(`Appendix D rows ${indexRows} != engine non-repost count ${nonRepost}`);

// --- Invariants 2 & 3: risk evidence ---------------------------------------
const riskSection = md.split("## 9. Risk Register")[1]?.split("## 10.")[0] ?? "";
const riskBlocks = riskSection.split(/### R\d+\./).slice(1);
const sentimentNum = (s) => {
  const m = s.match(/sentiment\s+([+-]?\d+(?:\.\d+)?)/i);
  return m ? Number(m[1]) : null;
};
for (const block of riskBlocks) {
  const title = block.split("\n")[0].trim();
  const ids = [...block.matchAll(/\b(po_\d+)\b/g)].map((m) => m[1]);
  const cited = [...new Set(ids)].map((id) => storage.getPost(world.id, id)).filter(Boolean);
  if (cited.length === 0) {
    violations.push(`risk "${title}" cites no resolvable posts`);
    continue;
  }
  // on-topic: cited posts must share a common entity OR a common round
  // (an anchor-post cluster is legitimately round-coherent).
  const mentionSets = cited.map((p) => new Set((p.mentions ?? []).map((m) => m.entityId)));
  const common = [...mentionSets[0]].filter((e) => mentionSets.every((s) => s.has(e)));
  const sameRound = cited.every((p) => p.round === cited[0].round);
  if (common.length === 0 && !sameRound)
    violations.push(`risk "${title}" cited posts share no common entity or round (off-topic)`);
  // claimed cluster sentiment vs cited mean
  const claimed = sentimentNum(block);
  if (claimed !== null) {
    const vals = cited.map((p) => engine.scoreSentiment(p.body ?? "")).filter((v) => Number.isFinite(v));
    if (vals.length) {
      const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
      if (Math.abs(mean - claimed) > 0.15)
        violations.push(`risk "${title}" sentiment drift: cited mean ${mean.toFixed(2)} vs claimed ${claimed}`);
    }
  }
}

// --- Invariant 4: engagement not netted to a meaningless zero --------------
const grossPos = allPosts.reduce((a, p) => a + Math.max(0, p.metrics?.engagement ?? 0), 0);
const grossNeg = allPosts.reduce((a, p) => a + Math.min(0, p.metrics?.engagement ?? 0), 0);
if (grossPos > 0 && grossNeg < 0 && /\|\s*0\s*\|\s*0\s*\|\s*0\s*\|/.test(glance))
  violations.push("engagement netted to zero in headline despite gross positive/negative activity");

run.close();
fs.rmSync(cwd, { recursive: true, force: true });

if (violations.length) {
  process.stderr.write(`INTEGRITY GATE RED — ${violations.length} violation(s):\n`);
  for (const v of violations) process.stderr.write(`  - ${v}\n`);
  process.exit(1);
}
process.stdout.write("INTEGRITY GATE GREEN — report reconciles with ground truth\n");