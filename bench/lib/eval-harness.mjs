#!/usr/bin/env node
// eval-harness.mjs — deterministic recall harness for the measurement wedge.
//
// Computes recall@k of a frozen answer key against a reviewer's matches file.
// No LLM is called anywhere: every number is arithmetic over two JSON inputs,
// so a given (key, matches) pair always yields byte-identical metrics.
//
// Usage:
//   node bench/lib/eval-harness.mjs \
//     --key bench/data-backtest/themes.json \
//     --matches <matches.json> \
//     --out <out.json>
//
// matches.json shape:
//   { "<case>": { "<themeId>": <rankMatched|null>, ... }, ... }
// where rankMatched is the 1-based position of the first submission objection
// that matched the theme (null = unmatched).
//
// Output shape:
//   { key, generated, cases: [{case, recallAt5, recallAt10, matched, unmatched}],
//     summary: {meanRecallAt5, meanRecallAt10, nCases, keyThemesTotal} }

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { pathToFileURL } from "node:url";

const USAGE =
  "usage: eval-harness.mjs --key <themes.json> --matches <matches.json> --out <out.json>";

/** Round to 2 decimals without binary float noise (0.520833 -> 0.52). */
function round2(x) {
  return Math.round((x + Number.EPSILON) * 100) / 100;
}

/**
 * Fraction of themes whose rank is an integer in [1, k]. `ranks` is the full
 * per-theme rank list for one case (nulls included), so the denominator is the
 * case's key-theme count even when nothing matched.
 */
export function recallAtK(ranks, k) {
  if (!Array.isArray(ranks) || ranks.length === 0) return 0;
  let hits = 0;
  for (const r of ranks) {
    if (typeof r === "number" && Number.isInteger(r) && r >= 1 && r <= k) hits++;
  }
  return hits / ranks.length;
}

function isPlainObject(v) {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/**
 * Validate a matches document against the key and return a normalised
 * Map<caseName, Map<themeId, rank|null>>. Throws on any id absent from the key
 * and on any malformed rank, rather than silently coercing it to a number.
 */
export function validateMatches(key, matches) {
  if (!isPlainObject(key) || !Array.isArray(key.cases)) {
    throw new Error("key must be an object with a cases[] array");
  }
  if (!isPlainObject(matches)) {
    throw new Error("matches must be an object keyed by case name");
  }

  const keyCases = new Map(); // case -> Set(themeId)
  for (const c of key.cases) {
    if (!c || typeof c.case !== "string") throw new Error("key case missing .case");
    const ids = new Set((c.themes ?? []).map((t) => t && t.id));
    keyCases.set(c.case, ids);
  }

  const normalised = new Map();
  for (const [caseName, themeMap] of Object.entries(matches)) {
    if (!keyCases.has(caseName)) {
      throw new Error(`unknown case "${caseName}" in matches (not present in key)`);
    }
    if (!isPlainObject(themeMap)) {
      throw new Error(`matches["${caseName}"] must be an object keyed by themeId`);
    }
    const keyIds = keyCases.get(caseName);
    const ranks = new Map();
    for (const [themeId, rank] of Object.entries(themeMap)) {
      if (!keyIds.has(themeId)) {
        throw new Error(
          `unknown theme "${themeId}" in matches for case "${caseName}" (not present in key)`
        );
      }
      if (rank !== null && (!Number.isInteger(rank) || rank < 1)) {
        throw new Error(
          `invalid rank for "${caseName}/${themeId}": expected an integer >= 1 or null, got ${JSON.stringify(rank)}`
        );
      }
      ranks.set(themeId, rank);
    }
    normalised.set(caseName, ranks);
  }
  return normalised;
}

/** Accept either the normalised Map or a plain {themeId: rank} object. */
function lookupRank(ranks, id) {
  if (ranks instanceof Map) return ranks.has(id) ? ranks.get(id) : null;
  if (isPlainObject(ranks)) {
    return Object.prototype.hasOwnProperty.call(ranks, id) ? ranks[id] : null;
  }
  return null;
}

/**
 * Score one key case. `ranks` maps themeId -> rankMatched|null for that case
 * (a missing theme is treated as unmatched, i.e. null).
 */
export function scoreCase(caseEntry, ranks = new Map()) {
  const themes = caseEntry.themes ?? [];
  const themeIds = themes.map((t) => t.id);
  const rankList = themeIds.map((id) => lookupRank(ranks, id));
  const matched = [];
  const unmatched = [];
  themeIds.forEach((id, i) => (rankList[i] !== null ? matched : unmatched).push(id));
  return {
    case: caseEntry.case,
    recallAt5: round2(recallAtK(rankList, 5)),
    recallAt10: round2(recallAtK(rankList, 10)),
    matched,
    unmatched,
  };
}

/**
 * Compute the metric document body (cases + summary) from a key and a matches
 * document. Validation runs first, so an unknown id throws before any scoring.
 */
export function computeMetrics(key, matches) {
  const normalised = validateMatches(key, matches);

  const cases = key.cases.map((c) => scoreCase(c, normalised.get(c.case) ?? new Map()));

  const nCases = cases.length;
  const keyThemesTotal = key.cases.reduce((n, c) => n + (c.themes?.length ?? 0), 0);
  const mean = (sel) =>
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

/** Parse `--flag value` / `--flag=value` args; throws on anything unexpected. */
export function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith("--")) throw new Error(`unexpected argument: ${arg}\n${USAGE}`);
    const eq = arg.indexOf("=");
    let name = arg;
    let value;
    if (eq !== -1) {
      name = arg.slice(0, eq);
      value = arg.slice(eq + 1);
    } else {
      value = argv[++i];
      if (value === undefined) throw new Error(`missing value for ${name}\n${USAGE}`);
    }
    if (!["--key", "--matches", "--out"].includes(name)) {
      throw new Error(`unknown flag: ${name}\n${USAGE}`);
    }
    out[name.slice(2)] = value;
  }
  for (const required of ["key", "matches", "out"]) {
    if (!out[required]) throw new Error(`missing required flag --${required}\n${USAGE}`);
  }
  return out;
}

function readJson(path, label) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (err) {
    throw new Error(`could not read ${label} at ${path}: ${err.message}`);
  }
}

/**
 * CLI entry: read key + matches, compute, write the output document.
 * Returns the document that was written.
 */
export function runCli(argv) {
  const args = parseArgs(argv);
  const key = readJson(args.key, "key");
  const matches = readJson(args.matches, "matches");

  const { cases, summary } = computeMetrics(key, matches);
  const doc = { key: args.key, generated: new Date().toISOString(), cases, summary };

  mkdirSync(dirname(args.out), { recursive: true });
  writeFileSync(args.out, JSON.stringify(doc, null, 2) + "\n");

  process.stdout.write(
    `recall@5 ${summary.meanRecallAt5} | recall@10 ${summary.meanRecallAt10} | ` +
      `${summary.nCases} cases | ${summary.keyThemesTotal} key themes -> ${args.out}\n`
  );
  return doc;
}

function main() {
  try {
    runCli(process.argv.slice(2));
  } catch (err) {
    process.stderr.write(`eval-harness: ${err.message}\n`);
    process.exitCode = 1;
  }
}

const invokedDirectly =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (invokedDirectly) main();
