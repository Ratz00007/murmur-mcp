# Murmur-MCP — Hostile-Production Readiness Audit & Remediation Plan

## Goal
Restore the gutted working tree to a buildable state, then fix every P0 crash/isolation/DoS bug and the top P1 scaling/concurrency debts in the Murmur MCP engine + hosted HTTP service, with a failing-test-first cycle per fix and the full gate sequence green at the end.

## Current context / assumptions (READ FIRST — zero-context implementer)
- Repo root: `C:/Users/ratin/Desktop/murmur-mcp`. The npm monorepo is `murmur/` (run all npm commands from `murmur/`). Shell is git-bash on Windows; pass native forward-slash paths (`C:/...`) to native tools.
- Packages: `murmur/packages/engine` (deterministic sim engine + SQLite store), `murmur/packages/server` (hermetic stdio MCP server, 12 tools), `murmur/packages/host` (the ONLY network surface — streamable-HTTP MCP on Render free tier, bearer auth, per-user SQLite), plus `adapters`, `prompts`, `templates`.
- **THE WORKING TREE IS GUTTED.** `git status` shows 107 tracked files deleted (` D`) — every source file under `murmur/packages/{engine,server,host,adapters,prompts,templates}` is missing from disk; the directories are empty shells. `node_modules` survives. Git HEAD (`b2a16c2`, branch `main`) still contains all of them. Two worktrees (`C:/tmp/murmur-HEAD`, `.../Temp/wt703-033d5c`) are prunable and point at commits already in `main` history — no lost commits there. `git stash list` is empty.
- **Prior remediation work is LOST.** Earlier agent sessions added an integrity gate (`demo:check`, `tests/integration/integrity.test.ts`, risk-validation in `report.ts`). NONE of it was committed; HEAD has no `demo:check` script and no risk-validation. It died with the gutted tree. Treat Phase-1 integrity work as NOT done and re-do it (Task 9).
- Untracked dirs `bench/`, `gallery/`, `reports/`, `tools/*.mjs` are prior-session artifacts. They are valid: `tools/generate-executive-pdf.mjs` imports `computeExecutiveARRRisk` etc., which DO exist in HEAD (`murmur/packages/engine/src/report-executive.ts`, re-exported from `index.ts`). Do not delete them; do not commit them unless asked.
- Audit evidence below was read from `git show HEAD:<path>` because the disk tree is empty. **All file:line references are against HEAD `b2a16c2`.** After Task 1 restores the tree they match disk.
- Gate sequence (from `murmur/`): `npm run build` → `npm run lint` (0 errors) → `npm run typecheck` → `npm run test` (unit+golden) → `npm run test:e2e` → `npm run cleanroom` (must print GATE GREEN) → `node ../tools/verify-claims.mjs` (CLAIM CHECK GREEN; slow, ≥300s, run alone).
- better-sqlite3 native ABI: if `npm run build`/tests throw `NODE_MODULE_VERSION` mismatch, run `npm rebuild better-sqlite3` once.
- Tests: vitest projects `unit`, `golden`, `e2e`. New unit tests go in `murmur/tests/unit/<name>.test.ts`. Host smoke test is opt-in: `MURMUR_HOST_SMOKE=1 npx vitest run tests/unit/host-smoke.test.ts` (needs built host dist).
- Commit hygiene: NEVER `git add` AGENTS.md/CLAUDE.md (gitignored, vault paths), `.murmur/`, `*.db`, `node_modules`, `graphify-out/`, `bench/`, `gallery/`, `reports/`. Stage only the source/test files you changed.

## The Verdict — 4 niche-calibrated Principal roles
1. **Principal Systems Architect (MCP/agent infra):** The engine↔server↔host layering is sound and the hermetic stdio / network host split is correct. But `host/src/index.ts` is a 188-line god-handler with no resource governance, and `engine/src/report.ts` is a 1500+ line god-object. Coupling is acceptable; governance is absent.
2. **Principal Performance/Resources Engineer:** The macro graph is correctly vectorized (TypedArrays, CSR) BUT its memory is governed by two independent caps whose PRODUCT is unbounded — a single call can allocate ~820 MB and block the event loop for seconds. Report generation triple-loads up to 100k posts. On a 512 MB Render free instance this is fatal.
3. **Principal Reliability/Concurrency Engineer:** better-sqlite3 serializes within one process, so single-process races are absent — but `mintId` and `createWorld` do read-modify-write WITHOUT a transaction, which corrupts ids/slugs the moment two processes share a DB file. `ServerContext.activeWorldId` is shared mutable state mutated on every resolve. Audit writes swallow errors. No fsync on atomic writes.
4. **Principal Security Engineer:** **Cross-tenant session access** — the host authenticates the token but never checks the token OWNS the requested `mcp-session-id`. Any valid token can drive any other tenant's session. Combined with userId-sanitization collisions and unbounded sessions, tenant isolation is not production-grade.

**Reality check (3 sentences):** As committed, the hosted service will leak one tenant's worlds to another authenticated caller, and a single `macro_sim` call at the documented maximums will OOM-crash the process for every tenant. The engine itself is deterministic and well-tested, but the network wrapper has no body limit, no session cap, no ownership check, and no product-cap on graph memory. None of this is exotic to fix — it is a day of disciplined patching — but shipping it to hostile traffic tomorrow would be negligent.

---

## P0 — Showstoppers (crash / isolation / DoS)

### P0-1. Cross-tenant session hijack (IDOR)
- **File:line:** `murmur/packages/host/src/index.ts:105-125` (`handleMcp`).
- **Failure trace:** `userIdFor(req)` (line 99) validates only that SOME configured token is present. Line 109 `sessions.get(sid)` fetches a session by the client-supplied `mcp-session-id` header. Lines 111-125: if a session exists it is used directly (`session.transport.handleRequest`) with NO comparison of `session.userId` to the authenticated `userId`.
- **Trigger scenario:** Tenant A (valid token) obtains/guesses tenant B's session UUID (leaks via logs, proxies, or a shared client) and sends `POST /mcp` with `Authorization: Bearer <A-token>` + `mcp-session-id: <B-sid>`. The host runs A's request against B's `ServerContext` → reads/writes B's worlds. Full cross-tenant data breach.
- **Blast radius:** Every tenant's worlds, seeds, personas, reports on the instance.
- **Exact fix:** insert an ownership gate immediately after line 109 (`let session ...`), before line 111 (`if (!session)`):
```ts
  if (session && session.userId !== userId) {
    sendJson(res, 403, { error: "session does not belong to this token" });
    return;
  }
```

### P0-2. macro_sim edge-product memory DoS
- **File:line:** `murmur/packages/server/src/tools/macro.ts:68` (`node_count .max(100000)`), `:75` (`average_degree .max(1024)`), `:104` (`createMacroGraphState`); `murmur/packages/engine/src/dynamics/macro-graph.ts:118` (`const edgeCount = nodeCount * averageDegree`), `:147-148` (`new Int32Array(edgeCount)` + `new Float32Array(edgeCount)`), `:154-164` (synchronous O(edgeCount) build loop).
- **Failure trace:** zod validates `node_count` and `average_degree` independently. `edgeCount = nodeCount * averageDegree` is never capped. At the documented maximums (100000 × 1024) `edgeCount = 102,400,000` → `columnIndices` 409.6 MB + `edgeWeights` 409.6 MB ≈ 820 MB, plus a 102.4M-iteration synchronous loop on the main thread.
- **Trigger scenario:** one authenticated `macro_sim` call with `{node_count:100000, average_degree:1024}`. On Render free (512 MB) the allocation OOM-kills the process; even where RAM suffices, the event loop blocks for seconds → all concurrent tenants time out.
- **Blast radius:** whole host process (all tenants), single request.
- **Exact fix (defense in depth, two places):**
  (a) In `macro.ts` handler, after line 102 (`const rounds = ...`) and before line 104 (`const state = ...`):
```ts
        const MAX_EDGES = 2_000_000;
        if (nodeCount * averageDegree > MAX_EDGES) {
          return ctx.fail(
            new Error(
              `node_count × average_degree = ${nodeCount * averageDegree} exceeds the ${MAX_EDGES}-edge cap; lower node_count or average_degree`,
            ),
          );
        }
```
  (b) In `macro-graph.ts` `createMacroGraphState`, right after line 118 (`const edgeCount = ...`):
```ts
  const MAX_EDGES = 2_000_000;
  if (edgeCount > MAX_EDGES) {
    throw new Error(`macro graph edge count ${edgeCount} exceeds cap ${MAX_EDGES}`);
  }
```
  Export `MAX_EDGES` from `macro-graph.ts` and import it in `macro.ts` rather than duplicating the literal (DRY): add `export const MAX_MACRO_EDGES = 2_000_000;` near the top of `macro-graph.ts`, use it in both spots.

### P0-3. Unbounded session map + no request body limit (resource exhaustion)
- **File:line:** `murmur/packages/host/src/index.ts:54` (`const sessions = new Map`), `:78-96` (`createSession` opens a SQLite-backed `ServerContext` per session), `:111-122` (new session on every unmatched request), `:128` (`createServer` with no body cap), `:114/:125` (`transport.handleRequest(req,res)` reads the body unbounded).
- **Failure trace:** With `enableJsonResponse:true` and no SSE, `transport.onclose` (line 87) frequently never fires for stateless JSON clients, so entries are never deleted. There is no TTL, no max count, no eviction. Each entry holds an open better-sqlite3 handle. Separately, nothing limits POST body size.
- **Trigger scenario:** (a) attacker with one valid token loops `POST /mcp` initialize → thousands of live SQLite handles + contexts → FD/memory exhaustion → crash. (b) attacker streams a multi-GB POST body → heap exhaustion → crash.
- **Blast radius:** whole host (all tenants).
- **Exact fix:** add a bounded session registry + body guard. Replace line 54 and add helpers:
```ts
const MAX_SESSIONS = 256;
const SESSION_TTL_MS = 30 * 60 * 1000;
const MAX_BODY_BYTES = 4 * 1024 * 1024; // 4 MiB
const sessions = new Map<string, Session & { lastSeen: number }>();

function evictSessions(): void {
  const now = Date.now();
  for (const [sid, s] of sessions) {
    if (now - s.lastSeen > SESSION_TTL_MS) {
      try { s.transport.close(); } catch { /* ignore */ }
      try { s.ctx.close(); } catch { /* ignore */ }
      sessions.delete(sid);
    }
  }
  while (sessions.size > MAX_SESSIONS) {
    const oldest = sessions.keys().next().value as string | undefined;
    if (oldest === undefined) break;
    const s = sessions.get(oldest)!;
    try { s.transport.close(); } catch { /* ignore */ }
    try { s.ctx.close(); } catch { /* ignore */ }
    sessions.delete(oldest);
  }
}
```
  In `createSession`, set `lastSeen: Date.now()` on the returned object and call `evictSessions()` before inserting. In `handleMcp`, on the existing-session path (line 125) set `session.lastSeen = Date.now()` before `handleRequest`. Add a body guard at the top of `handleMcp` (after the auth check):
```ts
  const len = Number(req.headers["content-length"] ?? 0);
  if (Number.isFinite(len) && len > MAX_BODY_BYTES) {
    sendJson(res, 413, { error: "request body too large" });
    req.destroy();
    return;
  }
```
  Also set server timeouts after `const server = createServer(...)` (before `server.listen`):
```ts
server.headersTimeout = 20_000;
server.requestTimeout = 120_000;
server.keepAliveTimeout = 5_000;
```
  NOTE: Content-Length can be absent (chunked). For a hard cap, also wrap the stream — see Task 4 test which sends an oversized chunked body; if the SDK buffers it, add a counting transform that aborts past MAX_BODY_BYTES. Verify against the SDK's body reading before declaring done.

### P0-4. userId sanitization collision breaks tenant isolation
- **File:line:** `murmur/packages/host/src/index.ts:70-76` (`userDataDir`), `:32-44` (`parseTokens`).
- **Failure trace:** `userId.replace(/[^a-zA-Z0-9._-]/g, "_")` maps distinct operator-chosen ids to the same directory: `"team/a"` and `"team_a"` both → `team_a`; `"."`/`".."` survive (dots are allowed) so `".."` → `path.join(DATA_ROOT,"users","..")` = `DATA_ROOT`, escaping the `users/` boundary. Two tenants sharing a sanitized id share one SQLite DB → data merge.
- **Trigger scenario:** operator provisions tokens for userIds `acme/prod` and `acme_prod` (both plausible). Both tenants write the same `murmur.db`.
- **Blast radius:** the colliding tenants' full data sets.
- **Exact fix:** validate ids at parse time and fail closed. In `parseTokens`, inside the `for` loop before `map.set`:
```ts
      if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$/.test(userId) || userId === "." || userId === "..") {
        throw new Error(`MURMUR_HOST_TOKENS userId must match /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$/ and not be '.'/'..': '${userId}'`);
      }
```
  And detect post-sanitize collisions (build a `Set` of sanitized dirs; throw on duplicate). Keep `userDataDir` as-is once ids are guaranteed safe.

---

## P1 — Scaling & Structural Debt

### P1-1. mintId read-modify-write race across processes
- **File:line:** `murmur/packages/engine/src/store/storage.ts:298-334`. `SELECT next_id` (line ~304) then `UPDATE next_id=n+1` (line ~325) is not atomic and not transactional. Within one process better-sqlite3 serializes calls (safe); across two processes sharing one DB file (horizontal host scaling, or stdio+host on one workspace) both can read `n` before either writes → duplicate id → INSERT collision / silent overwrite.
- **Fix:** single atomic statement: `INSERT INTO id_counters (world_id, table_name, next_id) VALUES (?,?,2) ON CONFLICT(world_id, table_name) DO UPDATE SET next_id = next_id + 1 RETURNING next_id - 1 AS n` (requires a UNIQUE/PK on `(world_id, table_name)` — verify schema; add migration if absent). Keep the legacy MAX-seed path for first insert. Golden replays must stay byte-identical (id strings unchanged).

### P1-2. createWorld slug uniqueness race + full-table scan
- **File:line:** `storage.ts:368-375`. `SELECT slug FROM worlds` loads ALL slugs into a Set each call (O(worlds) memory) and the dedupe loop is not transactional → two processes can pick the same slug → `worldDir` collision → artifact overwrite.
- **Fix:** add a UNIQUE index on `worlds.slug`; insert with retry-on-conflict appending `-2`, `-3`; or wrap select+insert in an IMMEDIATE transaction. Drop the full-table Set.

### P1-3. ServerContext.activeWorldId shared mutable state
- **File:line:** `murmur/packages/server/src/session.ts:70-87` (`resolveWorld` sets `this.activeWorldId`), `:41`. Concurrent tool calls on one session race: A resolves X (sets pointer), B resolves Y (sets pointer), A's next implicit call reads Y. Cross-world contamination within a tenant; non-deterministic under concurrency.
- **Fix:** do not mutate the shared pointer when an explicit id is passed (return the world without side effect); only set `activeWorldId` on explicit `world_open`. For the host, serialize requests per session (a per-session promise queue) so tool calls never interleave.

### P1-4. Report generation triple-loads up to 100k posts
- **File:line:** `murmur/packages/engine/src/analytics.ts:161`, `:336`, `:415` — three separate `storage.listPosts(world.id, { limit: FETCH_ALL })` (`FETCH_ALL = 100000`, `util/text.ts:7`). Each materializes all posts + JSON-parses nested columns. Report build = 3× full-table loads + GC churn; hundreds of MB transient on large worlds.
- **Fix:** load posts once at the top of the report pipeline and pass the array into `factionAnalysis`, `crossPlatform`, and the third consumer. Pure refactor; golden output must be unchanged.

### P1-5. Audit trail swallows write failures
- **File:line:** `session.ts:89-99` (`audit` catches and only `log.warn`). A failed audit write is invisible to the caller → compliance/forensics gap; the tool reports success while the trail has a hole.
- **Fix:** make audit failure fail the tool call (or return a degraded flag), and fsync the JSONL append. At minimum, propagate the error instead of swallowing.

### P1-6. Atomic write has no fsync; dossier version race
- **File:line:** `murmur/packages/engine/src/worlddir.ts:154-159` (`writeAtomic`: write tmp + rename, no `fsyncSync` → power loss can leave a zero-length file despite "atomic"), `:122-134` (`nextDossierVersion` readdir+max is racy under concurrent writes → two dossiers get the same version → overwrite).
- **Fix:** `fs.fsyncSync` the tmp fd before rename; allocate dossier versions inside the same transaction/lock as the write, or use a counter table.

### P1-7. report.ts god object
- **File:line:** `murmur/packages/engine/src/report.ts` (1500+ lines; risk register, trajectory, faction, platform, recommendations all inline). Untestable in isolation; every change risks golden drift.
- **Fix:** extract section builders into `report/sections/*.ts` with pure functions over the stats pack; keep `report.ts` as orchestrator. Do this AFTER the integrity gate (Task 9) so drift is caught.

---

## Delete & Rewrite
- **Rewrite `host/src/index.ts` session management** (not the whole file): the unbounded `Map` + ad-hoc `onclose` cleanup is broken beyond patching. Replace with the bounded, TTL'd, ownership-checked registry from P0-1/P0-3. Keep the auth parsing and routing.
- **Split `engine/src/report.ts`** into section modules (P1-7). Replace the monolith with an orchestrator + pure section builders.
- **Do NOT delete** the hermetic stdio server, the cleanroom gate, the macro TypedArray engine, or the untracked bench/gallery artifacts — they are correct/valuable.

---

## Fix Sequence (strictly ordered by dependency + risk; TDD per task)

> Each task: write the failing test → run it (confirm RED) → implement minimally → run (confirm GREEN) → `npm run build` + `npm run typecheck` → commit only the touched source/test files. Run the full gate sequence once at the end (Task 10).

### Task 1 — Restore the gutted tree (PREREQUISITE, no code change)
1. From repo root: `git restore -- murmur/packages`
2. Verify: `git status --short | grep -c '^ D'` → expected `0`.
3. Verify sources exist: `ls murmur/packages/engine/src/report.ts murmur/packages/host/src/index.ts` → both listed.
4. From `murmur/`: `npm run build` → expected tsup/tsc success (if `NODE_MODULE_VERSION` error: `npm rebuild better-sqlite3`, retry).
5. Baseline tests: `npm run test` → record the pass count (do not trust docs; measure). `npm run test:e2e` → record count.
6. Commit: nothing to commit (restore only). Proceed.

### Task 2 — P0-1 session ownership (security, highest risk)
- RED: create `murmur/tests/unit/host-session-ownership.test.ts`. Spin up the host handler in-process (import the built host or refactor `handleMcp` to be exportable for test). Provision two tokens `{a:"tokA", b:"tokB"}`. Initialize a session as B, capture its `mcp-session-id`. Send a request with `Authorization: Bearer tokA` + B's session id. Assert response is `403` (currently it is 200 → RED).
  - If `handleMcp` is not exportable, first refactor `host/src/index.ts` to export `handleMcp`/`createSession`/`sessions` behind a testable factory WITHOUT changing behavior; rebuild; then write the test.
- Run: `MURMUR_HOST_SMOKE=1 npx vitest run tests/unit/host-session-ownership.test.ts` → expect FAIL.
- GREEN: apply the P0-1 ownership gate snippet. Re-run → expect PASS.
- `npm run build && npm run typecheck`. Commit `host/src/index.ts` + the test.

### Task 3 — P0-2 macro edge cap (DoS)
- RED: `murmur/tests/unit/macro-edge-cap.test.ts`. Call `createMacroGraphState({nodeCount:100000, averageDegree:1024})` directly → expect it to THROW (currently allocates ~820 MB → RED; run with `--max-old-space-size=256` so the test fails fast instead of OOMing the box). Also assert a valid small graph (`nodeCount:1000, averageDegree:8`) still builds.
- Run: `npx vitest run tests/unit/macro-edge-cap.test.ts` → expect FAIL.
- GREEN: add `MAX_MACRO_EDGES` export + guard in `macro-graph.ts` (P0-2b) and the `ctx.fail` guard in `macro.ts` (P0-2a). Re-run → PASS.
- `npm run build && npm run typecheck`. Commit both files + test.

### Task 4 — P0-3 session cap + body limit + timeouts (DoS)
- RED: `murmur/tests/unit/host-resource-limits.test.ts`. (a) Create > MAX_SESSIONS sessions via the factory; assert `sessions.size <= MAX_SESSIONS` and oldest evicted. (b) Send a request with `content-length` > MAX_BODY_BYTES; assert `413`. (c) Assert `server.headersTimeout === 20000`.
- Run: `MURMUR_HOST_SMOKE=1 npx vitest run tests/unit/host-resource-limits.test.ts` → FAIL.
- GREEN: apply P0-3 registry + body guard + timeouts. For chunked bodies, add a counting stream guard if the SDK buffers unbounded (verify by sending a chunked oversized body in the test). Re-run → PASS.
- `npm run build && npm run typecheck`. Commit.

### Task 5 — P0-4 userId validation (isolation)
- RED: `murmur/tests/unit/host-userid-validation.test.ts`. `parseTokens('{"acme/prod":"t1","acme_prod":"t2"}')` → expect THROW (collision). `parseTokens('{"..":"t"}')` → expect THROW. Valid `{"acme-prod":"t"}` → ok.
- Run: `npx vitest run tests/unit/host-userid-validation.test.ts` → FAIL.
- GREEN: apply P0-4 validation + collision detection in `parseTokens`. Re-run → PASS.
- `npm run build && npm run typecheck`. Commit.

### Task 6 — P1-1/P1-2 storage atomicity (concurrency)
- RED: `murmur/tests/unit/storage-id-atomicity.test.ts`. Open TWO `Database` connections to the same temp file; call `mintPostId` interleaved (simulate by reading counter on both before writing) → assert no duplicate id. Assert `worlds.slug` has a UNIQUE constraint (insert duplicate slug directly → expect SQLITE_CONSTRAINT).
- Run: `npx vitest run tests/unit/storage-id-atomicity.test.ts` → FAIL.
- GREEN: atomic UPSERT…RETURNING for `id_counters` (add UNIQUE migration if needed); UNIQUE index on `worlds.slug` + conflict-retry in `createWorld`. **Verify golden replays byte-identical:** `npm run test -- --project golden` → all pass, id strings unchanged.
- `npm run build && npm run typecheck`. Commit storage.ts + schema.ts + test.

### Task 7 — P1-3 resolveWorld side-effect + per-session serialization
- RED: `murmur/tests/unit/session-resolve-purity.test.ts`. `resolveWorld("X")` then `resolveWorld("Y")` then implicit `resolveWorld()` → assert the implicit call does NOT silently return Y due to a raced pointer (define expected: explicit resolves must not mutate `activeWorldId`).
- Run → FAIL. GREEN: remove pointer mutation on explicit resolve (P1-3); add per-session promise queue in host. Re-run → PASS.
- `npm run build && npm run typecheck`. Commit session.ts + host + test.

### Task 8 — P1-4 analytics single-load + P1-5/P1-6 durability
- RED: `murmur/tests/unit/report-single-load.test.ts`. Spy on `storage.listPosts`; build a report; assert it is called ONCE for posts (currently 3× → RED). Add `worlddir` test asserting `writeAtomic` fsyncs (mock fs) and dossier versions don't collide under concurrent allocation.
- Run → FAIL. GREEN: thread a single posts array through analytics (P1-4); propagate audit errors + fsync (P1-5/P1-6). **Golden must stay byte-identical:** `npm run test -- --project golden`.
- `npm run build && npm run typecheck`. Commit analytics.ts, session.ts, worlddir.ts + tests.

### Task 9 — Re-do the LOST integrity gate (Phase 1 from the 10/10 plan)
- This work was never committed and is gone. Re-implement per `PLAN-10-10.md` Phase 1:
  - Add `murmur/tests/cleanroom/demo-check.mjs` + `"demo:check"` script in `murmur/package.json` that runs the demo pipeline and FAILS (non-zero) on: headline≠appendix sums; netted engagement (must be gross_positive/gross_negative); risk cited-mean drift >0.15 from claimed; cited post not mentioning the risk entity; missing sentiment rendered as 0 instead of null; entities with <3 mentions in tables; direction label contradicting fitted slope sign (|slope|>0.05 required for "drifting").
  - Add `murmur/tests/integration/integrity.test.ts` using current demo output as the failing fixture.
- RED: `npm run demo:check` → expect non-zero (the demo report has the known contradictions). GREEN: fix the report/risk generation until `npm run demo:check` exits 0.
- Commit demo-check.mjs, package.json, integrity.test.ts, and the report/risk fixes.

### Task 10 — Full gate + final commit
From `murmur/`, in order, each must pass:
1. `npm run build` → success.
2. `npm run lint` → 0 errors.
3. `npm run typecheck` → clean.
4. `npm run test` → all unit+golden pass (record count).
5. `npm run test:e2e` → all pass (record count).
6. `npm run cleanroom` → `GATE GREEN`.
7. `npm run demo:check` → exit 0.
8. From repo ROOT: `node tools/verify-claims.mjs` → `CLAIM CHECK GREEN` (run alone; ≥300s). If tool surface changed, sync the 6-place invariant (see skill) — this plan does NOT change the tool count, so claims should hold.
9. `git status` — confirm only intended source/test files staged; no DBs/AGENTS.md/bench/gallery. Commit with a descriptive message. Do NOT push unless asked.

---

## Tests / validation summary
- Every P0/P1 task follows RED→GREEN→build→typecheck→commit.
- Golden replays (`murmur/tests/golden`) are the determinism backstop: Tasks 6, 8, 9 MUST keep them byte-identical. If a golden fails, the change altered observable output — stop and reconcile, do not snapshot-update blindly.
- Host tests need `MURMUR_HOST_SMOKE=1` and a built host dist (`npm run build -w murmur-mcp-host`).
- The cleanroom gate proves the stdio artifact stays hermetic; host changes must NOT leak network code into `packages/server`.

## Risks, tradeoffs, open questions
- **Recovery risk:** `git restore -- murmur/packages` recovers HEAD, but any uncommitted edits beyond the deleted files are unrecoverable (stash empty). Confirm with the user that HEAD `b2a16c2` is the intended baseline before restoring. If they expected newer committed work, check `git reflog` first.
- **MAX_EDGES = 2,000,000** is a chosen safe ceiling (~16 MB CSR). Tradeoff: legitimate very-large graphs are rejected. Open question: what is the largest graph a real buyer needs? Tune the cap against that, not against the zod max.
- **MAX_SESSIONS = 256 / TTL 30 min / body 4 MiB** are starting values for a 512 MB free instance. Open question: expected concurrent tenants? Move to a paid instance + raise caps before scaling.
- **Per-session serialization (Task 7)** reduces intra-session throughput. Tradeoff accepted: correctness over parallelism within one tenant; parallelism across tenants is preserved.
- **Chunked body cap (Task 4)** depends on how the MCP SDK reads bodies. Open question: verify the SDK's buffering; if it reads the whole stream before the handler can abort, a counting transform is mandatory. Do not declare P0-3 done until the chunked-oversized test passes.
- **Lost Phase-1 work (Task 9)** must be re-done; the earlier "done" status in the handoff was wrong because it was never committed. Be explicit about this in any status report.
- **Open decision (product):** the 10/10 plan's Phase 5 backtest / design-partner questions are unrelated to this production-hardening plan and remain blocked on the user; do not conflate them.