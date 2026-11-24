/**
 * Report integrity gate (PLAN-10-10 Phase 1, re-instated).
 * Runs tests/cleanroom/demo-check.mjs, which fails (non-zero) on any internal
 * contradiction between the rendered report and ground truth recomputed from
 * storage. Requires the built engine dist (npm run build / npm run test:e2e).
 *
 * PLAN-10-10 item 7 adds the report-trust structure check: the markdown must
 * lead with the executive summary and every key finding must carry a
 * confidence label with a resolvable evidence post.
 */
import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import * as engine from "@murmur/engine";
import { runPipeline } from "../helpers/pipeline.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..", "..");

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "murmur-integrity-md-"));

describe("report integrity gate", () => {
  it("demo:check reconciles the report with ground truth", () => {
    const out = execFileSync(
      process.execPath,
      [path.join(root, "tests", "cleanroom", "demo-check.mjs")],
      { cwd: root, encoding: "utf8" },
    );
    expect(out).toContain("INTEGRITY GATE GREEN");
  }, 180000);

  it("leads with the executive summary and labels key findings with confidence + evidence", async () => {
    const dir = tmp();
    const run = await runPipeline(engine, {
      cwd: dir,
      seed: "integrity-structure-seed",
      rounds: 5,
      population: 12,
    });
    try {
      const md = run.markdown;

      // The header (title + metadata + rule) is the title block; the first
      // section after it must be the executive summary.
      const rule = md.indexOf("\n---\n");
      expect(rule, "report must close its header with a rule").toBeGreaterThan(-1);
      const afterHeader = md.slice(rule + "\n---\n".length);
      const firstSection = afterHeader
        .split("\n")
        .find((line) => line.startsWith("## "));
      expect(firstSection?.trim()).toBe("## 1. Executive Summary");

      // ...and it must actually carry the narrative, not just the heading.
      const execBody =
        afterHeader.split("## 1. Executive Summary")[1]?.split(/\n## /)[0] ?? "";
      expect(execBody.trim().length).toBeGreaterThan(40);

      // Every key finding is tagged `[confidence: high|med|low · po_N]` and
      // the linked post resolves in storage.
      const findingsSection =
        md.split("## 3. Key Findings")[1]?.split(/\n## /)[0] ?? "";
      const findingLines = findingsSection
        .split("\n")
        .filter((line) => /^\d+\. /.test(line));
      expect(findingLines.length).toBeGreaterThanOrEqual(3);
      for (const line of findingLines) {
        const tag = line.match(/\[confidence: (high|med|low) · (po_\d+)\]\s*$/);
        expect(
          tag,
          `key finding must end with a confidence tag linking a post: ${line}`,
        ).not.toBeNull();
        expect(
          run.storage.getPost(run.worldId, tag![2]),
          `confidence evidence ${tag![2]} must resolve to a stored post`,
        ).not.toBeNull();
      }
    } finally {
      run.close();
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 180000);
});