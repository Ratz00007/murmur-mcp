#!/usr/bin/env node
/**
 * MurmurBench — append-only SHA-256 audit ledger for benchmark artifacts.
 *
 * Every artifact under --root is content-hashed with SHA-256 and appended to a
 * JSONL ledger as one `{ ts, path, sha256, bytes }` record per file. The ledger
 * is never rewritten: each run appends a fresh snapshot, and `--check` compares
 * the latest recorded hash for each path against the file on disk.
 *
 * Tamper detection (`--check`) reports three kinds of drift and exits non-zero
 * if any is found:
 *   MODIFIED    recorded hash != current hash
 *   MISSING     recorded path no longer exists under the root
 *   UNRECORDED  a file under the root with no ledger record
 *   CORRUPT     a ledger line that will not parse as a record
 *
 * The ledger file itself is excluded from hashing — otherwise a snapshot could
 * never contain its own hash — so --ledger may live inside --root.
 *
 * Usage:
 *   node bench/lib/audit-ledger.mjs [--root DIR] [--ledger FILE]
 *   node bench/lib/audit-ledger.mjs --check [--root DIR] [--ledger FILE]
 */
import { createHash } from "node:crypto";
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
} from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
export const DEFAULT_ROOT = resolve(HERE, "..", "data-backtest");
export const DEFAULT_LEDGER = join(DEFAULT_ROOT, "audit-ledger.jsonl");

const USAGE = `Usage: node bench/lib/audit-ledger.mjs [--root DIR] [--ledger FILE]
       node bench/lib/audit-ledger.mjs --check [--root DIR] [--ledger FILE]

Hashes every artifact under --root (default: ${DEFAULT_ROOT}) with SHA-256 and
appends { ts, path, sha256, bytes } records to --ledger (default:
${DEFAULT_LEDGER}). With --check, verifies instead of writing: exits non-zero
and prints MODIFIED / MISSING / UNRECORDED mismatches.`;

const toPosix = (p) => p.split(sep).join("/");

/** Recursively collect regular files under `root`, sorted. Symlinks are skipped. */
export function collectArtifacts(root, { exclude = [] } = {}) {
  const skip = new Set(exclude.map((p) => resolve(p)));
  const out = [];
  const walk = (dir) => {
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch (err) {
      throw new Error(`cannot read directory ${dir}: ${err.message}`);
    }
    entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    for (const ent of entries) {
      const abs = join(dir, ent.name);
      if (skip.has(abs)) continue;
      if (ent.isDirectory()) walk(abs);
      else if (ent.isFile()) out.push(abs);
    }
  };
  walk(resolve(root));
  return out;
}

export function sha256File(file) {
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}

/** Hash every artifact; records carry root-relative POSIX paths, sorted by path. */
export function hashTree(root, opts = {}) {
  const base = resolve(root);
  return collectArtifacts(base, opts).map((abs) => ({
    path: toPosix(relative(base, abs)),
    sha256: sha256File(abs),
    bytes: statSync(abs).size,
  }));
}

export function parseArgs(argv) {
  const args = { root: DEFAULT_ROOT, ledger: DEFAULT_LEDGER, check: false, help: false };
  let i = 0;
  const value = (flag) => {
    const v = argv[++i];
    if (v === undefined) throw new Error(`missing value for ${flag}`);
    return v;
  };
  for (; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--root") args.root = value(a);
    else if (a.startsWith("--root=")) args.root = a.slice("--root=".length);
    else if (a === "--ledger") args.ledger = value(a);
    else if (a.startsWith("--ledger=")) args.ledger = a.slice("--ledger=".length);
    else if (a === "--check") args.check = true;
    else if (a === "--help" || a === "-h") args.help = true;
    else throw new Error(`unknown argument: ${a}`);
  }
  return args;
}

/** Append one record per artifact to the ledger; returns the records written. */
export function appendSnapshot({
  root = DEFAULT_ROOT,
  ledger = DEFAULT_LEDGER,
  ts = new Date().toISOString(),
} = {}) {
  const ledgerPath = resolve(ledger);
  const records = hashTree(root, { exclude: [ledgerPath] }).map((r) => ({ ts, ...r }));
  mkdirSync(dirname(ledgerPath), { recursive: true });
  if (records.length) {
    appendFileSync(ledgerPath, `${records.map((r) => JSON.stringify(r)).join("\n")}\n`, "utf8");
  }
  return records;
}

/**
 * Read the ledger. Later records win for a path, so a re-run updates the
 * expected hash without invalidating earlier snapshots. Malformed lines are
 * reported rather than silently dropped.
 */
export function readLedger(ledger) {
  const ledgerPath = resolve(ledger);
  if (!existsSync(ledgerPath)) return { latest: new Map(), errors: [], count: 0 };
  const latest = new Map();
  const errors = [];
  let count = 0;
  const lines = readFileSync(ledgerPath, "utf8").split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    let rec;
    try {
      rec = JSON.parse(line);
    } catch (err) {
      errors.push({ line: i + 1, error: err.message });
      continue;
    }
    if (!rec || typeof rec.path !== "string" || typeof rec.sha256 !== "string") {
      errors.push({ line: i + 1, error: "record missing path/sha256" });
      continue;
    }
    count++;
    latest.set(rec.path, rec);
  }
  return { latest, errors, count };
}

/** Re-hash the tree and compare it against the latest ledger record per path. */
export function verify({ root = DEFAULT_ROOT, ledger = DEFAULT_LEDGER } = {}) {
  const ledgerPath = resolve(ledger);
  const { latest, errors, count } = readLedger(ledgerPath);
  const current = new Map(
    hashTree(root, { exclude: [ledgerPath] }).map((r) => [r.path, r]),
  );

  const mismatches = errors.map((e) => ({ kind: "corrupt-ledger-line", ...e }));

  for (const [path, rec] of latest) {
    const now = current.get(path);
    if (!now) {
      mismatches.push({ kind: "missing", path, expected: rec.sha256, recordedBytes: rec.bytes ?? null });
    } else if (now.sha256 !== rec.sha256) {
      mismatches.push({
        kind: "modified",
        path,
        expected: rec.sha256,
        actual: now.sha256,
        recordedBytes: rec.bytes ?? null,
        actualBytes: now.bytes,
      });
    }
  }
  for (const [path, now] of current) {
    if (!latest.has(path)) {
      mismatches.push({ kind: "unrecorded", path, actual: now.sha256, actualBytes: now.bytes });
    }
  }

  mismatches.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  return { ok: mismatches.length === 0, checked: current.size, recorded: latest.size, ledgerRecords: count, mismatches };
}

export function formatMismatches(mismatches) {
  return mismatches
    .map((m) => {
      if (m.kind === "modified") {
        return `  MODIFIED   ${m.path}  recorded=${m.expected} actual=${m.actual} (bytes ${m.recordedBytes ?? "?"} -> ${m.actualBytes})`;
      }
      if (m.kind === "missing") return `  MISSING    ${m.path}  recorded=${m.expected}`;
      if (m.kind === "unrecorded") return `  UNRECORDED ${m.path}  actual=${m.actual}`;
      return `  CORRUPT     ledger line ${m.line}: ${m.error}`;
    })
    .join("\n");
}

export async function main(argv = process.argv.slice(2)) {
  let args;
  try {
    args = parseArgs(argv);
  } catch (err) {
    console.error(`audit-ledger: ${err.message}`);
    return 2;
  }
  if (args.help) {
    console.log(USAGE);
    return 0;
  }
  try {
    if (args.check) {
      const res = verify({ root: args.root, ledger: args.ledger });
      if (res.ok) {
        console.log(
          `OK: verified ${res.checked} artifact(s) against ${resolve(args.ledger)} (${res.ledgerRecords} ledger record(s))`,
        );
        return 0;
      }
      console.log(`TAMPER DETECTED: ${res.mismatches.length} problem(s) across ${res.checked} artifact(s)`);
      console.log(formatMismatches(res.mismatches));
      console.log(`FAILED: ledger ${resolve(args.ledger)} does not match ${resolve(args.root)}`);
      return 1;
    }
    const records = appendSnapshot({ root: args.root, ledger: args.ledger });
    console.log(`Hashed ${records.length} artifact(s) -> ${resolve(args.ledger)} (append-only)`);
    return 0;
  } catch (err) {
    console.error(`audit-ledger: ${err.message}`);
    return 1;
  }
}

const invokedDirectly =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (invokedDirectly) process.exitCode = await main();
