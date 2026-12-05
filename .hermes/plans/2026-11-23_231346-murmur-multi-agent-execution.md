# MURMUR — Multi-Agent Execution Plan (PLAN ONLY)

Date: 2026-11-23 · Repo: `C:/Users/ratin/Desktop/murmur-mcp` (monorepo `murmur/`)
Executed by: parallel subagent team (Hermes delegation), gated waves.
Evidence key: [V] verified now · [H] hypothesis · [S] source-cited 2026-11-23.

---

## Goal
Execute the recommended pivot from `PROJECT DOMINATION PROTOCOL`'s plan — stop selling the simulation, build the **measurement/evaluation wedge** plus the option-agnostic engineering hardening — as gated waves of parallel subagents, without ever regressing the green baseline (674 unit+golden, 194 e2e, all gates).

## Current context / assumptions (VERIFIED — read before dispatching)
- Monorepo `murmur/`: `packages/{engine,prompts,adapters,templates,server,host}`. Gates (from `murmur/`): `npm run build` → `lint` → `typecheck` → `test` (unit+golden, 674 passed/1 skipped) → `test:e2e` (194) → `cleanroom` (GATE GREEN) → `demo:check` (INTEGRITY GATE GREEN). From repo root: `node tools/verify-claims.mjs` (CLAIM CHECK GREEN). [V]
- **CI already exists**: `.github/workflows/ci.yml` runs build/typecheck/lint/test/test:e2e/cleanroom/`tools/golden-hash.mjs`/`tools/verify-claims.mjs`/hygiene. It does **not** run `demo:check`. Do NOT plan "add CI"; plan "add the integrity gate to CI." [V]
- **The simulation is not a moat.** BACKTEST-5 (frozen commit `9b3854a`, run commit `a8ec21b`): blind mean recall@5 = A(single prompt) 0.521, B(full sim) 0.500, C(extraction) 0.458; paired B−A = −0.021; B≥A 5/8. §7 verdict: cut the simulation. Assets: `bench/data-backtest/{themes.json,announcements/,arms/,scoring/,RESULT.md,DECISION.json}`, driver `bench/lib/arm-b-generic.mjs`. [V]
- **Crowded category**: MiroFish (browser multi-agent launch/pricing prediction, from $14.99/mo), Artificial Societies/Aaru, Crowdglass, Prehearse; incumbents Brandwatch/Meltwater/Talkwalker/Sprinklr/Hootsuite/Pulsar. [S]
- **Harness contamination bug (fixed, must not regress)**: a leaked host `MURMUR_WORKSPACE` made concurrent Arm B servers share one world. Fix: driver forces `env.MURMUR_WORKSPACE = WORKSPACE` (`bench/lib/arm-b-generic.mjs`). A regression test for this invariant does NOT yet exist. [V]
- Report rendering lives in `murmur/packages/engine/src/report-render.ts` (+ `report-html.ts`, `report-executive.ts`); report PDF still emits raw Mermaid. [V]
- Personas are templated archetypes; no real-data grounding. [V]
- Constraint learned: the shared model rate-limits under high concurrency (HTTP 429). Cap parallel arms at ~4 and make every agent resumable/idempotent. [V]

## Architecture / approach
Three gated waves. Wave 0 is a cheap decision gate (research + buyer/partner validation) because the product bet is only worth building if the measurement wedge has a buyer. Wave 1 is option-agnostic hardening that is worth doing under any outcome (CI integrity gate, contamination regression test, report trust fixes). Wave 2 builds the measurement wedge (eval harness + scorecard) only if Wave 0 says go. Each wave ends with a named gate command that must print the expected string; no wave merges on red. Subagents work in isolated scratch dirs, never share a workspace, and never export `MURMUR_WORKSPACE`.

**Hard rule for every agent:** run the full gate sequence before committing; stage only the files you changed; never `git add` `.murmur/`, `*.db`, `AGENTS.md`, `CLAUDE.md`, `bench/`, `gallery/`, `reports/`, `node_modules`.

---

## WAVE 0 — Decision gate (2 agents, parallel, ~30 min; no code)

**Agent R1 — wedge demand validation.** Task: determine whether anyone pays for *independent accuracy evaluation* of reaction-simulation / social-listening tools. Search for: vendor evaluation/audit services, procurement requirements for AI-generated research, "model evaluation" budgets, social-listening RFP language. Deliverable: `bench/data-backtest/WEDGE-RESEARCH.md` with (a) 5–8 real buyers/programs with URLs, (b) whether they buy audits/evals or only software, (c) a one-paragraph go/no-go. Rule: mark each claim [S] with URL or [H]; no invented buyers.

**Agent R2 — competitor depth.** Task: for MiroFish, Artificial Societies/Aaru, Crowdglass, Prehearse + 2 incumbents, capture pricing, claimed method, whether they publish outcome accuracy/backtests, and any evaluation/audit offering. Deliverable: append a `## Competitor depth (validated)` table to `WEDGE-RESEARCH.md`. Rule: distinguish facts [S] from hypotheses [H]; do not invent weaknesses.

**Gate 0:** human (the user) reads `WEDGE-RESEARCH.md` and picks Option 1 (wedge), 2 (consulting), or 3 (open-source+stop). **Kill criterion:** if R1 finds no eval/audit budget, skip Wave 2 and go Option 2/3.

---

## WAVE 1 — Option-agnostic hardening (4 agents, parallel; safe under any option)

### Task 1A — Wire the integrity gate into CI (TDD-ish, tiny)
- File: `.github/workflows/ci.yml` (job `tests`, after the `cleanroom` step, before the golden-hash step).
- Add exactly:
```yaml
      - run: npm run demo:check    # report-vs-ground-truth integrity gate
```
- Verify locally (expected exact output): `cd murmur && npm run demo:check` → `INTEGRITY GATE GREEN — report reconciles with ground truth`.
- Commit: `ci: run the demo integrity gate in CI`.
- Rollback: remove the one line.

### Task 1B — Contamination regression test (TDD)
- New file: `murmur/tests/unit/workspace-env-contract.test.ts`.
- RED first: write a test that (1) sets `process.env.MURMUR_WORKSPACE = <tmpA>`, constructs `new Workspace(<tmpB>)`, asserts `.root === <tmpA>`; (2) sets it to `<tmpB>`, asserts root flips; (3) deletes the env and asserts `findWorkspaceRoot` throws when no marker exists. Run `npx vitest run tests/unit/workspace-env-contract.test.ts --project unit` → confirm it FAILS if the contract is broken (temporarily point `Workspace` at cwd to see red, then revert).
- GREEN: ensure `murmur/packages/engine/src/worlddir.ts` honours `MURMOR_WORKSPACE` (it does) and that `bench/lib/arm-b-generic.mjs` contains the forced override. Add a guard assertion reading the driver file text: `expect(src).toContain("MURMUR_WORKSPACE: WORKSPACE")`.
- Verify: `npx vitest run tests/unit/workspace-env-contract.test.ts --project unit` → 3 passed. Then `npm run test` → 675 passed, 1 skipped.
- Commit: `test(harness): pin the per-case workspace env contract (contamination regression)`.

### Task 1C — Report trust: exec summary first + confidence labels (TDD, structure-only first)
- Files: `murmur/packages/engine/src/report-render.ts`, `murmur/packages/engine/src/report-claims.ts`.
- RED: add a structural test (extend `tests/integration/integrity.test.ts` or `murmur/packages/engine/src/engine.test.ts`) asserting the rendered markdown begins with a `# ` title then a one-paragraph executive summary, and that every finding line carries a `[confidence: high|med|low]` tag with a `po_N` link. Run it → expect FAIL (current report lacks per-claim confidence tags).
- GREEN (minimal): in `renderReportMarkdown`, emit `## Executive Summary` immediately after the title block and tag each key finding with `[confidence: X · po_N]`. Do not change numbers; if a number changes, the integrity gate + golden must be re-run deliberately.
- Verify: new test passes; `npm run demo:check` → INTEGRITY GATE GREEN; `npm run test -- --project golden` → all pass (update golden snapshots only via the sanctioned path and note the diff).
- Commit: `feat(report): lead with exec summary + per-claim confidence labels`.

### Task 1D — Charts render server-side (no raw Mermaid in PDF)
- File: `murmur/packages/engine/src/report-html.ts` (+ a new `murmur/packages/engine/src/report-charts.ts`).
- RED: test that HTML export contains an inline `<svg>` (or PNG data URI) for the sentiment chart, not a ```mermaid fence. Expect FAIL.
- GREEN: implement a tiny dependency-free SVG line-chart builder (polyline per entity, axes as lines/text) and embed it in `renderReportHtml`; keep the mermaid block only in the `.md` artifact. If a dependency is truly needed, prefer `mermaid-cli` via npx and record the cost; YAGNI applies — SVG by hand is enough.
- Verify: test passes; `npm run build` → success; `npm run typecheck` → 0 errors.
- Commit: `feat(report): render charts as inline SVG in HTML/PDF`.

**Gate 1:** `cd murmur && npm run build && npm run lint && npm run typecheck && npm run test && npm run test:e2e && npm run cleanroom && npm run demo:check` all green, and `cd .. && node tools/verify-claims.mjs` → CLAIM CHECK GREEN. Expected: 678 unit+golden (674 + 1B's 3 + any 1C/1D unit tests), 194 e2e, GATE GREEN, INTEGRITY GATE GREEN.

---

## WAVE 2 — Measurement wedge MVP (ONLY if Gate 0 = Option 1; 3 agents, parallel)

### Task 2A — Versioned evaluation harness
- New file: `bench/lib/eval-harness.mjs` wrapping the frozen protocol: load `bench/data-backtest/themes.json`, score a submission dir with the blind reviewer contract, emit `scoring/<name>.json`. DRY: reuse the BACKTEST-5 directory layout; do not fork the format.
- Test: `bench/tests/eval-harness.test.mjs` (node:test or vitest e2e) asserting a known submission scores identically to `submission-1.json`. Verify: `npx vitest run tests/integration/eval-harness.test.ts --project e2e` → pass.

### Task 2B — Scorecard surface
- New file: `murmur/packages/engine/src/eval-scorecard.ts` + an HTML renderer, showing per-case recall@5/@10, pre-emption, and a confidence band. Keep it dependency-free SVG/HTML.
- Test: structural (contains the case ids, bars proportional to recall). Verify: build + typecheck + the new unit test.

### Task 2C — Audit ledger
- New file: `bench/lib/audit-ledger.mjs`: content-hash every arm artifact + key on every run (SHA-256), append-only JSONL, mirroring the discipline that caught the contamination. Test: tamper-detection (flip a byte → hash mismatch reported).
- Verify: run on `bench/data-backtest` → prints N hashed artifacts; flip test fails as expected.

**Gate 2:** harness test green; `node tools/verify-claims.mjs` unchanged; the wedge README documents the pre-registration/blinding rules. **Kill criterion:** if Gate 0 was Option 2/3, delete the Wave-2 branch and instead do Task 3A/3B below.

---

## WAVE 3 — Conditional branches

**If Option 1 (wedge):** Task 3A real-data persona seeding: new `murmur/packages/engine/src/ingest/seed-from-corpus.ts` (Reddit/X/G2/ticket ingestion with dedup + an undecided middle); TDD with fixture inputs; gate: inter-rater agreement ≥85% on 50 labelled posts. Task 3B price/offer page + 3 design-partner calls (human).

**If Option 2 (consulting):** Task 3A deliverable kit (dossier template + exec-summary one-pager + proposal skeleton) under `gallery/`; Task 3B publish the method write-up. No engine changes beyond Wave 1.

**If Option 3 (stop/open-source):** Task 3A README repositioning to "hermetic simulation engine + evaluation method"; Task 3B archive the hosted consumer tier (keep the cleanroom-gated stdio/npm/registry surfaces); Task 3C write the BACKTEST-5 postmortem as the public artifact.

---

## Tests / validation (global)
- Every code task: RED → run (fail) → minimal GREEN → run (pass) → commit.
- Baseline that must stay green: 674 unit+golden, 194 e2e, cleanroom GATE GREEN, demo:check INTEGRITY GATE GREEN, verify-claims CLAIM CHECK GREEN. Re-measure counts; never trust docs.
- Golden/backstop: `npm run test -- --project golden` must stay byte-identical unless a report-content change is intended, in which case the diff is reviewed and committed explicitly.
- Integrity: `npm run demo:check` must exit 0 after any report change.

## Risks, tradeoffs, open questions
- **Strategy risk (highest):** the wedge may have no buyer (Gate 0 exists to kill this cheaply). Do not build Wave 2 before Gate 0.
- **429 rate limits:** cap concurrency at 4; agents must be resumable and retry. A failed arm resumes from its `state.json`.
- **Contamination class:** one workspace per agent; never export `MURMUR_WORKSPACE`; Task 1B pins this.
- **Report changes ripple into golden/verify-claims:** expect count bumps; sync docs with `node tools/verify-claims.mjs --write` and commit the doc sync.
- **Open:** which option Gate 0 selects; whether the user supplies real corpus data; whether a paid model is available for a stronger-arm rerun; hosted-tier budget.
- **Explicitly out of scope:** adding personas/models to "improve" the sim, consumer UI bloat, microservices, event sourcing. The evidence says these do not create value.

## Multi-agent roster (summary)
| Wave | Agents | Parallelism | Gate |
|---|---|---|---|
| 0 | R1 research, R2 competitors | 2 | user picks Option |
| 1 | 1A CI, 1B isolation test, 1C report trust, 1D SVG charts | 4 | full gate sequence green |
| 2 | 2A harness, 2B scorecard, 2C audit ledger | 3 (Option 1 only) | harness test + ledger |
| 3 | branch-specific | 2 | per-branch |

Execution note: dispatch waves sequentially; within a wave, dispatch all agents in one `delegate_task` call; stop the wave on any red gate before the next.