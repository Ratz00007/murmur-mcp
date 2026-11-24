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
import {
  recallAtK,
  validateMatches,
  scoreCase,
  computeMetrics,
} from "../../murmur/packages/engine/src/eval-metrics.ts";

// Re-exported so existing importers (and the harness tests) keep working while
// the arithmetic stays defined exactly once, in the engine package.
export { recallAtK, validateMatches, scoreCase, computeMetrics };

const USAGE =
  "usage: eval-harness.mjs --key <themes.json> --matches <matches.json> --out <out.json>";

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
