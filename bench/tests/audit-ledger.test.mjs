/**
 * MurmurBench — audit-ledger tamper-detection tests (node:test).
 *
 * Contract under test: a snapshot hashes every artifact under a root with
 * SHA-256 into an append-only JSONL ledger, and `--check` must fail loudly
 * (non-zero exit + named mismatch) when a recorded file changes afterwards.
 *
 * Run: node --test bench/tests/audit-ledger.test.mjs
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { appendSnapshot, hashTree, readLedger, verify } from "../lib/audit-ledger.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const LIB = resolve(HERE, "..", "lib", "audit-ledger.mjs");

function makeRoot() {
  const root = mkdtempSync(join(tmpdir(), "murmur-audit-ledger-"));
  mkdirSync(join(root, "nested"), { recursive: true });
  writeFileSync(join(root, "a.txt"), "alpha\n");
  writeFileSync(join(root, "nested", "b.json"), '{"b":2}\n');
  return root;
}

function cli(args) {
  return spawnSync(process.execPath, [LIB, ...args], { encoding: "utf8" });
}

test("(1) hashes every artifact under a root with SHA-256 and byte counts", () => {
  const root = makeRoot();
  try {
    const records = hashTree(root);
    assert.equal(records.length, 2);
    assert.deepEqual(records.map((r) => r.path), ["a.txt", "nested/b.json"]);

    const a = records[0];
    assert.equal(a.sha256, createHash("sha256").update(readFileSync(join(root, "a.txt"))).digest("hex"));
    assert.equal(a.bytes, Buffer.byteLength("alpha\n"));
    assert.equal(records[1].bytes, Buffer.byteLength('{"b":2}\n'));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("appends an append-only snapshot and --check passes on an untouched tree", () => {
  const root = makeRoot();
  const ledger = join(root, "audit-ledger.jsonl"); // inside root: must be excluded from hashing
  try {
    const written = appendSnapshot({ root, ledger });
    assert.equal(written.length, 2);
    assert.ok(written.every((r) => /^\d{4}-\d{2}-\d{2}T/.test(r.ts)));

    const run = cli(["--check", "--root", root, "--ledger", ledger]);
    assert.equal(run.status, 0, run.stdout + run.stderr);
    assert.match(run.stdout, /OK: verified 2 artifact/);

    // Append-only: a second snapshot adds records rather than replacing them.
    appendSnapshot({ root, ledger });
    assert.equal(readLedger(ledger).count, 4);

    const again = cli(["--check", "--root", root, "--ledger", ledger]);
    assert.equal(again.status, 0, again.stdout + again.stderr);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("(2)+(3) flipping a byte makes --check report the mismatch and exit non-zero", () => {
  const root = makeRoot();
  const ledger = join(root, "sub", "audit-ledger.jsonl");
  try {
    appendSnapshot({ root, ledger });

    const target = join(root, "nested", "b.json");
    const flipped = Buffer.from(readFileSync(target));
    flipped[flipped.length - 2] ^= 0x01;
    writeFileSync(target, flipped);

    const result = verify({ root, ledger });
    assert.equal(result.ok, false);
    assert.equal(result.mismatches.length, 1);
    assert.equal(result.mismatches[0].kind, "modified");
    assert.equal(result.mismatches[0].path, "nested/b.json");

    const run = cli(["--check", "--root", root, "--ledger", ledger]);
    assert.notEqual(run.status, 0);
    assert.match(run.stdout, /TAMPER DETECTED/);
    assert.match(run.stdout, /MODIFIED\s+nested\/b\.json/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("deleting an artifact is reported as MISSING and fails --check", () => {
  const root = makeRoot();
  const ledger = join(root, "audit-ledger.jsonl");
  try {
    appendSnapshot({ root, ledger });
    rmSync(join(root, "a.txt"));

    const result = verify({ root, ledger });
    assert.equal(result.ok, false);
    assert.deepEqual(result.mismatches.map((m) => [m.kind, m.path]), [["missing", "a.txt"]]);

    const run = cli(["--check", "--root", root, "--ledger", ledger]);
    assert.notEqual(run.status, 0);
    assert.match(run.stdout, /MISSING\s+a\.txt/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("an unrecorded new artifact is reported as UNRECORDED and fails --check", () => {
  const root = makeRoot();
  const ledger = join(root, "audit-ledger.jsonl");
  try {
    appendSnapshot({ root, ledger });
    writeFileSync(join(root, "sneaked-in.txt"), "not in the snapshot\n");

    const result = verify({ root, ledger });
    assert.equal(result.ok, false);
    assert.deepEqual(result.mismatches.map((m) => [m.kind, m.path]), [["unrecorded", "sneaked-in.txt"]]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
