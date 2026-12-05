# MURMUR — Project Domination Plan (PLAN ONLY, no build)

Date: 2026-11-23 · Scope: `C:/Users/ratin/Desktop/murmur-mcp` (monorepo `murmur/`)
Evidence key: **[V]** verified against repo/benchmark output · **[H]** hypothesis, needs validation · **[S]** source-cited (retrieval 2026-11-23).

---

## 0. Executive verdict (read this first)

**Murder the premise before it murders the budget.** The ambition — "be the best product in its niche" — is not supported by the project's own pre-registered evidence, and the niche is already occupied by productized, cheaper competitors. Two independent facts force this:

1. **The engine does not beat a baseline.** BACKTEST-5 (frozen 2026-11-19, run 2026-11-22) is the project's own calibration test. Blind scoring vs a frozen answer key: single-prompt baseline **0.521**, full Murmur pipeline **0.500**, extraction ablation **0.458** mean recall@5. Paired B−A = **−0.021**; B≥A on only **5/8**. The pre-registered §7 rule fires: **cut the simulation** [V].
2. **The category is crowded and upstream-funded.** Direct competitors already sell "predict reaction to a launch/pricing change" as a hosted product: **MiroFish** (browser multi-agent, 3 rounds, up to 24 stakeholders, from **$14.99/mo**) [S], **Artificial Societies/Aaru** (personas grounded in real anonymised profiles + influence networks) [S], **Crowdglass** (88 AI stakeholders on a simulated social graph) [S], **Prehearse** (7 archetypes reacting on X over 72h) [S]. Incumbent listening platforms (Brandwatch, Meltwater, Talkwalker, Sprinklr/Hootsuite Lumen, Pulsar Crisis Oracle) own the budget and the data [S].

The panel critique already scored the report **3/10 as a decision document** [V]. The competitive set is not weak; it is ahead on productization and price. Therefore the honest plan is **not** "out-feature MiroFish." It is: **stop treating the simulation as the product; extract the two assets that are real; choose a defensible micro-wedge or stop.**

What is real and defensible-ish:
- **A)** A deterministic, hermetic, cleanroom-gated simulation engine + a rigorous **pre-registered evaluation methodology** (BACKTEST-5) — an engineering asset, not a product moat [V].
- **B)** The hosted MCP surface (12 tools, Render free tier, per-user isolation, cleanroom gate) — works, but is a commodity [V].

Everything else (personas, "ranked objection dossier," hosted consumer sim) is **replaceable** [V].

---

## 1. Forensic project intelligence [V unless noted]

**Architecture map.** `murmur/` npm monorepo: `packages/engine` (deterministic sim + SQLite store + report render), `packages/prompts`, `packages/adapters` (fixture-only, hermetic), `packages/templates`, `packages/server` (hermetic stdio MCP, 12 tools), `packages/host` (streamable-HTTP MCP, Render). Host is the only network surface; server is hermetic (cleanroom gate) [V].

**Tool inventory.** 12 MCP tools across 9 modules; published `murmur-mcp@1.0.0`; listed in MCP Registry (`io.github.Ratz00007/murmur-mcp`); OpenAI/Cursor plugin packages exist but are **unsubmitted** (portal flow not completed) [V].

**Working [V]:** build/lint/typecheck/unit(674)+golden/e2e(194)/cleanroom/demo:check/verify-claims all green; demo runs headless (mock brain); integrity gate reconciles report vs ground truth; host auth/isolation/resource governance hardened (P0 fixes); report.ts split; atomic ids; fsync durability.

**Incomplete / broken [V]:** no real-data persona grounding (templated archetypes); no calibration loop (BACKTEST-5 is the first); report contradictions historically (now gated); objection engine only interface-deep; no CI (gates are manual); no observability/metrics; hosted tier spins down; plugin submissions not completed.

**Critical risks [V]:** single-maintainer; free-tier host; no revenue; no defensible moat (proven); contamination-prone parallel harness (found/fixed); eval methodology is a script set, not a product.

**Unknowns [H]:** whether any buyer pays for "simulated reaction"; whether the eval methodology is valued by sim/listening vendors; competitor pricing/funding/retention; regulatory posture of AI-generated market research.

---

## 2. Brutal product teardown + scorecard

Problem solved: "rehearse community reaction to a pricing/launch change." Pain is real but **low-frequency and low-budget**; the buyer already has a substitute (a good prompt + a consultant). Why choose us: nothing proven. Why reject: no measured edge (0.50 vs 0.52), 3/10 report, cheap entrants. Replaceable: yes, by MiroFish ($14.99/mo) and by a single LLM call.

| Dimension | Score/10 | Evidence |
|---|---|---|
| Product-market fit | 3 | No paying buyer; panel 3/10; BACKTEST-5 negative [V] |
| Differentiation | 2 | Sim beaten by one prompt; direct competitors [V][S] |
| Usability | 5 | MCP tool surface is technical; no end-user UI; PDF renders badly [V] |
| Functionality | 6 | Real engine, 12 tools, deterministic; but shallow dossier [V] |
| Reliability | 8 | 674+194 tests, gates, cleanroom, atomic ids [V] |
| Technical quality | 8 | Hermetic split, typed monorepo, counter-backed ids [V] |
| Commercial readiness | 2 | No pricing, no acquisition, no revenue, unsubmitted plugins [V] |

**The engineering is better than the product.** That inversion is the whole strategy problem.

---

## 3. Competitive intelligence (2026-11-23)

| Competitor | What it does | Price | Our edge? |
|---|---|---|---|
| **MiroFish** [S] | Browser multi-agent launch/pricing/policy prediction; 3 rounds; ≤24 stakeholders; probability report | from $14.99/mo | None. Cheaper, easier, no setup. |
| **Artificial Societies / Aaru** [S] | Personas grounded in real anonymised profiles + influence networks | enterprise (H) | They have the real-data grounding we lack. |
| **Crowdglass** [S] | 88 AI stakeholders on a simulated social graph for PR statements | enterprise (H) | More productized crisis sim. |
| **Prehearse** [S] | 7 archetypes react on X over 72h | enterprise (H) | Narrow but shipped. |
| **Brandwatch/Meltwater/Talkwalker/Sprinklr/Hootsuite/Pulsar** [S] | Real coverage listening + predictive crisis | enterprise | Own budget, data, distribution. |

Must match: speed-to-report, structured output, documented method, price transparency.
Must outperform: nothing today.
Ignored openings (hypotheses): (i) **outcome-grounded evaluation** of sim tools (who is accurate? nobody publishes it); (ii) **audit/compliance-grade** method (pre-registration, blinding, hashes); (iii) pricing-team-native workflow, not a chat box.
Category creation (hypothesis): become the **"consumer reports" of reaction simulation** — the independent accuracy benchmark — rather than another simulator.

Validate before committing: competitor pricing/funding/retention; whether any vendor buys evaluation; whether procurement cares about audit-grade method.

---

## 4. Strategy — three honest options (pick one; do not hedge)

**Option 1 — Recommended if continuing: "the measurement wedge" (pick-and-shovels).**
Stop selling simulation. Sell the **independent accuracy evaluation** of reaction-sim tools and the audit-grade method (pre-registration, blind scoring, outcome keys) to vendors, agencies, and large pricing/comms teams. Murmur's engine becomes the *instrument*, not the product. Defensibility: low-to-moderate (methodology is copyable, but being first + published helps). Revenue: reports/service. This is the only path that uses what Murmur uniquely built [V].

**Option 2 — Consulting accelerator.** Keep the engine as an internal tool for the user's advisory/freelance pricing work; sell the *service* and the deliverable, not the software. Honest, low-scale, no moat.

**Option 3 — Stop / open-source.** Publish the hermetic engine + BACKTEST-5 method as a credibility asset (npm/registry already live); cut the hosted consumer sim; redeploy effort to a wedge with evidence.

**Explicitly rejected:** "out-feature MiroFish," "dominate the sim category," "add more personas/models." These contradict the project's own data.

---

## 5. Three-layer roadmap (for the recommended wedge; renumber if Option 2/3)

**Layer A — Competitive parity (only if a software path is kept):** end-user report UI (exec summary, confidence labels, PNG charts), reliability SLOs, price page, delete cosmetic claims.
**Layer B — Superiority:** real-data-grounded personas; a calibration loop that beats the single-prompt baseline on a *harder* benchmark (un-pre-empted themes); vendor-agnostic evaluation harness; audit ledger (hashes, blinding, versioning).
**Layer C — Category creation:** the independent "reaction-sim accuracy index": pre-registered, blinded, outcome-linked scores across tools; publish quarterly; own the definition of "accurate."

If Option 1/3: Layer A collapses to "publish method + engine"; skip consumer UI.

---

## 6–12. Domain gap notes (condensed, evidence-led)

- **UI/UX (P):** no product surface; add a reading-grade report + an eval-scorecard UI only if software survives. Fix PDF/Mermaid rendering [V].
- **Architecture:** the monorepo split is sound; do not microservice. Add CI (gates are manual) and per-case workspace isolation as a library invariant (the contamination bug class) [V].
- **Backend:** strong; keep atomic ids/fsync/limits; add metrics/tracing.
- **AI layer:** the core weakness. Adopt the panel's fix: real-data seeding, un-pre-empted-theme metric, multi-seed spread, LLM-judged stance; tie model choice to task performance via the eval harness [V/H].
- **Security:** host hardened (P0s fixed); keep cleanroom; add abuse rate limits; no secrets in repo (hold).
- **Testing:** gates green but manual; wire build+test+cleanroom+demo:check into CI; add the integrity gate to PR blocking [V].
- **Performance/scale:** 100k-post analytics single-load fixed; macro cap fixed; hosted free tier is not a scale story; if software continues, move off free tier [V].
- **Commercial:** no pricing/revenue; unit economics undefined; procurement/united-tech risk unassessed [H].

---

## 13. Gap register (top items)

| # | Gap | Evidence | Impact | Severity | Priority | Recommendation | Dep | Effort | Validation |
|---|---|---|---|---|---|---|---|---|---|
| G1 | No measured advantage over a single prompt | BACKTEST-5 B−A −0.021 | commercial existential | Critical | P0 | Decide wedge via Option 1/2/3; re-baseline on un-pre-empted themes | — | S | Repeat blind benchmark |
| G2 | Crowded, cheaper direct competitors | MiroFish $14.99 etc. [S] | positioning | Critical | P0 | Do not compete on sim UX; pick measurement/consulting wedge | G1 | S | buyer interviews |
| G3 | No real-data persona grounding | templated archetypes [V] | quality | High | P1 | Seed from real threads/G2/tickets; dedup; undecided middle | G1 | M | inter-rater agreement |
| G4 | Report contradicts itself / renders poorly | panel 3/10; raw mermaid [V] | trust | High | P1 | Confidence labels, exec summary, PNG charts | — | M | 2-min stranger test |
| G5 | No CI; gates manual | gates green but hand-run [V] | velocity/regression | High | P1 | Wire gates into CI; block PRs | — | S | green CI run |
| G6 | Parallel harness contamination | MURMUR_WORKSPACE leak [V] | integrity | High | P1 | Workspace as driver invariant + isolation test | — | S | concurrent-run test |
| G7 | Unsubmitted plugins/distribution | packages exist, portal incomplete [V] | acquisition | Medium | P2 | Complete OpenAI/Cursor submission only if software continues | G1 | S | portal approval |
| G8 | No pricing/revenue/unit economics | — [V] | commercial | High | P1 | Define offer + price in chosen wedge | G1 | S | 3 design-partner calls |
| G9 | Objection engine shallow | interface-only [V] | product | Medium | P2 | Cluster+rank with frequency×severity×reach | G3 | M | dossier quality review |
| G10 | Free-tier host, spin-down | Render free [V] | reliability | Medium | P2 | Move off free tier or accept SLO | G1 | S | uptime check |

Blockers: G1, G2. Enhancements: G4, G9. Compliance/quality: G5, G6.

---

## 14. Execution programme (if directed to build)

Ordered, each independently verifiable, with rollback:
1. **Decision gate (G1/G2):** 3 buyer/partner interviews + competitor pricing validation → choose Option 1/2/3. **Kill criterion:** if no one values the measurement wedge, take Option 3.
2. **CI (G5):** GitHub Actions running build→lint→typecheck→test→e2e→cleanroom→demo:check; block merge on red.
3. **Isolation invariant (G6):** driver/test asserting one workspace per run under concurrency.
4. **Wedge build (G1-chosen):** measurement harness as a versioned, pre-registered eval service + scorecard UI; OR consulting deliverable kit; OR open-source release + write-up.
5. **Quality (G3/G4):** real-data seeding + report redesign behind the chosen wedge.
Never remove the cleanroom gate, the integrity gate, or the hermetic host split. Every increment keeps the 674+194 baseline green.

## 15. Final audit criteria (what "better" must prove)

- A blind benchmark where the chosen wedge beats the appropriate baseline by a pre-set margin.
- A paying or committed design partner (Option 1/2) or a published, cited evaluation artifact (Option 3).
- Gates green in CI, not by hand; contamination test passes; host P0 fixes retained.
- No claim of "domination" without those. The current product is **not** category-leading and will not be by feature addition.

---

### Bottom line
Do not build more simulation. The data says it loses to one prompt, and the category has cheaper shipped rivals. Either **sell the measurement/methodology** (the only defensible asset), **sell the service**, or **open-source and stop**. This plan chooses deliberately instead of pretending parity is superiority.