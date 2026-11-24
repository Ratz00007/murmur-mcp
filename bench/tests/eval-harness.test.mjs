// Deterministic recall harness — unit tests (node:test).
// Run: node --test bench/tests/eval-harness.test.mjs
//
// The harness computes recall@k from a frozen answer key plus a reviewer's
// rank-matched map. It never calls an LLM: the numbers are pure arithmetic
// over two JSON inputs. These tests pin that arithmetic and the validation
// rules (unknown case/theme ids must throw, not silently score).

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  recallAtK,
  scoreCase,
  computeMetrics,
  validateMatches,
  runCli,
} from "../lib/eval-harness.mjs";

// 2 cases x 2 themes — tiny synthetic key, deliberately not the real corpus.
const KEY = {
  protocol: "SYNTHETIC-1",
  frozen: "2026-11-24",
  cases: [
    { case: "case-a", themes: [{ id: "t1" }, { id: "t2" }] },
    { case: "case-b", themes: [{ id: "t3" }, { id: "t4" }] },
  ],
};

const MATCHES = {
  "case-a": { t1: 1, t2: 7 }, // @5: 1/2, @10: 2/2
  "case-b": { t3: null, t4: 3 }, // @5: 1/2, @10: 1/2
};

test("recallAtK counts only non-null ranks at or below k", () => {
  const ranks = [1, 7, null, 5, 4];
  assert.equal(recallAtK(ranks, 5), 3 / 5);
  assert.equal(recallAtK(ranks, 10), 4 / 5);
  assert.equal(recallAtK([null, null], 5), 0);
  assert.equal(recallAtK([], 5), 0);
});

test("scoreCase splits matched/unmatched and reports both recalls", () => {
  const a = scoreCase(KEY.cases[0], MATCHES["case-a"]);
  assert.deepEqual(a.matched, ["t1", "t2"]); // any non-null rank counts as matched
  assert.deepEqual(a.unmatched, []);
  assert.equal(a.recallAt5, 0.5);
  assert.equal(a.recallAt10, 1);

  const b = scoreCase(KEY.cases[1], MATCHES["case-b"]);
  assert.deepEqual(b.matched, ["t4"]);
  assert.deepEqual(b.unmatched, ["t3"]);
  assert.equal(b.recallAt5, 0.5);
  assert.equal(b.recallAt10, 0.5);
});

test("scoreCase treats a key theme absent from matches as unmatched", () => {
  const c = scoreCase(
    { case: "x", themes: [{ id: "a" }, { id: "b" }] },
    { a: 2 }
  );
  assert.deepEqual(c.matched, ["a"]);
  assert.deepEqual(c.unmatched, ["b"]);
  assert.equal(c.recallAt5, 0.5);
});

test("computeMetrics emits the output shape and macro means", () => {
  const { cases, summary } = computeMetrics(KEY, MATCHES);
  assert.deepEqual(
    cases.map((c) => c.case),
    ["case-a", "case-b"]
  );
  // mean@5 = (0.5 + 0.5)/2 = 0.5 ; mean@10 = (1 + 0.5)/2 = 0.75
  assert.equal(summary.meanRecallAt5, 0.5);
  assert.equal(summary.meanRecallAt10, 0.75);
  assert.equal(summary.nCases, 2);
  assert.equal(summary.keyThemesTotal, 4);
});

test("validateMatches throws on an unknown case id", () => {
  assert.throws(
    () => validateMatches(KEY, { "no-such-case": { t1: 1 } }),
    /unknown case.*no-such-case/i
  );
});

test("validateMatches throws on an unknown theme id", () => {
  assert.throws(
    () => validateMatches(KEY, { "case-a": { nope: 1 } }),
    /unknown theme.*nope.*case-a/i
  );
});

test("validateMatches rejects malformed rank values instead of coercing", () => {
  for (const bad of ["1", 0, -2, 1.5, true, {}]) {
    assert.throws(
      () => validateMatches(KEY, { "case-a": { t1: bad } }),
      /invalid rank/
    );
  }
});

test("runCli writes the full output document to --out", () => {
  const dir = mkdtempSync(join(tmpdir(), "eval-harness-"));
  try {
    const keyPath = join(dir, "themes.json");
    const matchesPath = join(dir, "matches.json");
    const outPath = join(dir, "out.json");
    writeFileSync(keyPath, JSON.stringify(KEY));
    writeFileSync(matchesPath, JSON.stringify(MATCHES));

    const doc = runCli(["--key", keyPath, "--matches", matchesPath, "--out", outPath]);

    assert.equal(doc.key, keyPath);
    assert.ok(!Number.isNaN(Date.parse(doc.generated)));
    assert.equal(doc.summary.meanRecallAt5, 0.5);
    assert.equal(doc.cases.length, 2);
    assert.deepEqual(JSON.parse(readFileSync(outPath, "utf8")), doc);
    assert.ok(doc.summary.keyThemesTotal === 4);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("runCli refuses an unknown id rather than writing a score", () => {
  const dir = mkdtempSync(join(tmpdir(), "eval-harness-"));
  try {
    const keyPath = join(dir, "themes.json");
    const matchesPath = join(dir, "matches.json");
    const outPath = join(dir, "out.json");
    writeFileSync(keyPath, JSON.stringify(KEY));
    writeFileSync(matchesPath, JSON.stringify({ "case-a": { ghost: 1 } }));

    assert.throws(
      () => runCli(["--key", keyPath, "--matches", matchesPath, "--out", outPath]),
      /unknown theme/
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
