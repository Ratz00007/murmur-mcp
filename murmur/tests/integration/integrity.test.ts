/**
 * Report integrity gate (PLAN-10-10 Phase 1, re-instated).
 * Runs tests/cleanroom/demo-check.mjs, which fails (non-zero) on any internal
 * contradiction between the rendered report and ground truth recomputed from
 * storage. Requires the built engine dist (npm run build / npm run test:e2e).
 */
import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..", "..");

describe("report integrity gate", () => {
  it("demo:check reconciles the report with ground truth", () => {
    const out = execFileSync(
      process.execPath,
      [path.join(root, "tests", "cleanroom", "demo-check.mjs")],
      { cwd: root, encoding: "utf8" },
    );
    expect(out).toContain("INTEGRITY GATE GREEN");
  }, 180000);
});