#!/usr/bin/env node
/**
 * Generic Arm B driver (BACKTEST-5): runs the FULL Murmur pipeline over the MCP
 * server with a host model authoring each submission. Parameterized by env:
 *   CASE      — case id (used for world name + dirs)
 *   ANN_FILE  — path to the blind announcement text
 *   SEED      — determinism seed
 *   ROUNDS    — sim rounds (default 3)
 *   OUT_DIR   — bench/data-backtest/arms/b/<CASE> (default)
 *   POP       — persona count (default 8)
 * Modes: plan | submit  (state machine persisted in OUT_DIR/state.json).
 * The host model authors each OUT_DIR/submits/<file> then re-runs `submit`.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const HERE = dirname(fileURLToPath(import.meta.url)); // bench/lib
const BENCH = join(HERE, "..");
const ROOT = join(BENCH, "..");
const MONOREPO = join(ROOT, "murmur");
const SERVER = join(MONOREPO, "packages", "server", "dist", "index.js");

const CASE = process.env.CASE;
const ANN_FILE = process.env.ANN_FILE;
const SEED = process.env.SEED ?? `arm-b-${CASE}`;
const ROUNDS = Number(process.env.ROUNDS ?? 3);
const POP = Number(process.env.POP ?? 8);
const OUT_DIR = process.env.OUT_DIR ?? join(BENCH, "data-backtest", "arms", "b", CASE);
const TASK_DIR = join(OUT_DIR, "tasks");
const SUBMIT_DIR = join(OUT_DIR, "submits");
const STATE_FILE = join(OUT_DIR, "state.json");
const WORKSPACE = join(OUT_DIR, "world");
if (!CASE || !ANN_FILE) {
  console.error("usage: CASE=... ANN_FILE=... node bench/lib/arm-b-generic.mjs [plan|submit]");
  process.exit(2);
}
mkdirSync(TASK_DIR, { recursive: true });
mkdirSync(SUBMIT_DIR, { recursive: true });
mkdirSync(WORKSPACE, { recursive: true });

const ANNOUNCEMENT = readFileSync(ANN_FILE, "utf8");
function loadState() {
  if (existsSync(STATE_FILE)) return JSON.parse(readFileSync(STATE_FILE, "utf8"));
  return { step: "init", taskIds: {}, round: 0 };
}
function saveState(s) { writeFileSync(STATE_FILE, JSON.stringify(s, null, 2)); }

async function main() {
  const mode = process.argv[2];
  const transport = new StdioClientTransport({
    command: process.execPath, args: [SERVER], cwd: WORKSPACE,
    // FORCE the per-case workspace: a leaked MURMUR_WORKSPACE in the host env
    // would otherwise make every spawned server share one world (cross-case
    // contamination). This override is load-bearing — do not remove it.
    env: { ...process.env, MURMUR_WORKSPACE: WORKSPACE, MURMUR_LOG: "error" },
  });
  const client = new Client({ name: "arm-b", version: "0.0.0" });
  await client.connect(transport);
  const call = async (name, args = {}) => {
    const res = await client.callTool({ name, arguments: args });
    const text = res.content?.find((c) => c.type === "text")?.text ?? "";
    return JSON.parse(text);
  };
  const state = loadState();
  try {
    if (mode === "plan" && state.step === "init") {
      const world = await call("world_init", { name: CASE, description: `BACKTEST-5 ${CASE}`, seed: SEED });
      if (!world.ok) throw new Error("world_init: " + JSON.stringify(world));
      await call("seed_add", { source: "text", title: `${CASE} announcement`, text: ANNOUNCEMENT });
      await call("world_config", { rounds: ROUNDS });
      const plan = await call("ontology", { action: "plan" });
      writeFileSync(join(TASK_DIR, "01-ontology-plan.json"), JSON.stringify(plan, null, 2));
      state.worldId = world.world.id;
      state.taskIds.ontology = plan.taskId;
      state.step = "ontology-submit";
      saveState(state);
      console.log(`WROTE 01-ontology-plan.json (task ${plan.taskId}). Author ${join(SUBMIT_DIR, "01-ontology.json")} as {"result": {...}} then run submit.`);
    } else if (mode === "submit") {
      const step = state.step;
      if (step === "ontology-submit") {
        const sub = JSON.parse(readFileSync(join(SUBMIT_DIR, "01-ontology.json"), "utf8"));
        const res = await call("ontology", { action: "submit", task_id: state.taskIds.ontology, result: sub.result ?? sub });
        console.log("ontology submit:", JSON.stringify({ ok: res.ok, rejected: res.rejected }));
        if (!res.ok) return;
        await call("graph", { action: "build" });
        const plan = await call("personas", { action: "plan", count: POP });
        writeFileSync(join(TASK_DIR, "02-personas-plan.json"), JSON.stringify(plan, null, 2));
        state.taskIds.personas = plan.taskId; state.step = "personas-submit"; saveState(state);
        console.log(`WROTE 02-personas-plan.json. Author 02-personas.json then submit.`);
      } else if (step === "personas-submit") {
        const sub = JSON.parse(readFileSync(join(SUBMIT_DIR, "02-personas.json"), "utf8"));
        const res = await call("personas", { action: "submit", task_id: state.taskIds.personas, result: sub.result ?? sub });
        console.log("personas submit:", JSON.stringify({ ok: res.ok, rejected: res.rejected, population: res.population }));
        if (!res.ok) return;
        const batch = await call("sim", { action: "next_batch" });
        writeFileSync(join(TASK_DIR, `03-sim-r1-batch.json`), JSON.stringify(batch, null, 2));
        state.taskIds.sim = batch.taskId; state.round = 1; state.step = "sim"; saveState(state);
        console.log(`WROTE 03-sim-r1-batch.json. Author 03-sim-r1.json then submit.`);
      } else if (step === "sim") {
        const r = state.round;
        const sub = JSON.parse(readFileSync(join(SUBMIT_DIR, `0${2 + r}-sim-r${r}.json`), "utf8"));
        const res = await call("sim", { action: "submit", task_id: state.taskIds.sim, generations: sub.generations ?? [], finalize: sub.finalize ?? false });
        console.log(`sim r${r} submit:`, JSON.stringify({ ok: res.ok, advanced: res.advanced, rejected: res.rejected }));
        if (!res.ok) return;
        if (r >= ROUNDS) {
          const plan = await call("report", { action: "plan", mode: "dossier" });
          writeFileSync(join(TASK_DIR, "06-dossier-plan.json"), JSON.stringify(plan, null, 2));
          state.taskIds.dossier = plan.taskId; state.step = "dossier-submit"; saveState(state);
          console.log(`WROTE 06-dossier-plan.json. Author 07-dossier.json then submit.`);
        } else {
          state.round = r + 1;
          const batch = await call("sim", { action: "next_batch" });
          writeFileSync(join(TASK_DIR, `0${2 + state.round}-sim-r${state.round}-batch.json`), JSON.stringify(batch, null, 2));
          state.taskIds.sim = batch.taskId; saveState(state);
          console.log(`WROTE batch round ${state.round}. Author 0${2 + state.round}-sim-r${state.round}.json then submit.`);
        }
      } else if (step === "dossier-submit") {
        const sub = JSON.parse(readFileSync(join(SUBMIT_DIR, "07-dossier.json"), "utf8"));
        const res = await call("report", { action: "submit", task_id: state.taskIds.dossier, draft: sub.draft ?? sub });
        console.log("dossier submit:", JSON.stringify({ ok: res.ok, rejected: res.rejected, version: res.version }));
        if (!res.ok) return;
        const exp = await call("report", { action: "export", mode: "dossier", version: res.version });
        writeFileSync(join(OUT_DIR, "dossier-export.json"), JSON.stringify(exp, null, 2));
        state.step = "done"; saveState(state);
        console.log("DONE. dossier-export.json written.");
      } else {
        console.log(`nothing to do for step=${step}`);
      }
    } else {
      console.log(`usage: node bench/lib/arm-b-generic.mjs [plan|submit] (state.step=${state.step})`);
    }
  } finally {
    await client.close().catch(() => {});
  }
}
await main();