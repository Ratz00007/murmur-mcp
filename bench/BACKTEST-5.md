# BACKTEST-5 — Pre-Registration (Phase 5)

**Status: FROZEN — 2026-11-19 (commit timestamp is the seal).** Every §8 item is checked; the answer key (`data-backtest/themes.json`) and blind inputs were committed before any arm output existed.

**Relationship to MurmurBench-0.** This is a **successor benchmark, not an
amendment**. `bench/PROTOCOL.md` stays sealed exactly as committed; its N=1
result stays on the record. Amending a sealed protocol after seeing that its
kill criterion is unresolvable would be the goalpost move the seal exists to
prevent. A new pre-registration with a new, harder question is the honest
alternative.

---

## 1. Why MurmurBench-0 could not settle the decision

Recorded in `GOAL.md`, not re-litigated here:

- The corpus yielded **one** verified announcement↔reaction pair. A ±0.15
  absolute recall difference is not resolvable at N=1, and one objection from
  12 comments makes high recall nearly free by chance.
- Two independent scorers disagreed on nearly every judgement while agreeing
  the decision-relevant number was 0.0 — evidence the design, not the engine,
  was the limiting factor.
- The blocker was **retrieval**, not analysis: public threads react to a change
  without linking the announcement that caused it.

**The fix is not a better scraper. It is a different ground-truth unit.**

## 2. The change that unblocks this phase

| | MurmurBench-0 | BACKTEST-5 |
|---|---|---|
| Ground truth | objections extracted from **one scraped thread** | objection **themes** documented in public record |
| Evidence unit | a comment id | **two independent public citations** |
| Requires | thread that links its own announcement | nothing — themes are reported in press, postmortems, vendor walkbacks |
| N | 1 | 8 |
| Blinding | thread unseen by both arms | announcement unseen by both arms; themes unseen until scoring |

An objection theme is a **recurring, named complaint about the change itself**
— e.g. "fee is charged on installs the developer cannot audit". It is not a
sentiment score, not a prediction, and not a single commenter's wording.

**Why this is not a weakening of the standard.** A scraped comment is one
person's phrasing; a theme is the claim that survived contact with the public
record. Both are external to Murmur. The theme standard is stricter in one
respect: it requires the complaint to have been raised widely enough to be
documented twice, which filters the idiosyncratic one-off that made N=1 noisy.

**The circularity guard.** A theme may not enter the answer key because it
"feels obvious" or because the corpus file already lists it. It enters only
with two independent citations that predate the run and are reachable by a
reader who has never seen Murmur. Corpus themes (`ingest/corpus/*.ts`) are
*candidates only* until re-cited — if a corpus theme cannot be independently
cited, it is dropped, not kept on trust.

## 3. The 8 cases

Chosen for: a first-party announcement that is fetchable and states the change;
documented public objection themes; a mix of developer-tooling licensing,
API pricing, PaaS free-tier removal, and enterprise licensing; and **no case
already used to tune Murmur's prompts**.

| # | Case | Announcement | Citation status |
|---|---|---|---|
| 1 | Unity Runtime Fee (2023-09) | unity.com/blog/unity-plans-pricing-and-packaging-updates | corpus themes, needs re-cite |
| 2 | Docker Hub Free Team sunset (2023-03) | docker.com/developers/free-team-faq | corpus themes, needs re-cite |
| 3 | HashiCorp → BSL (2023-08) | hashicorp.com/blog/hashicorp-adopts-business-source-license | corpus themes, needs re-cite |
| 4 | Redis → RSAL/SSPL (2024-03) | redis.io/blog/redis-adopts-dual-source-available-licensing | corpus themes, needs re-cite |
| 5 | Heroku free tier removal (2022-08, effective 2022-11-28) | help.heroku.com/RSBRUH58 | 2 sources found |
| 6 | Twitter/X API paywall (2023-02) | devcommunity.x.com/t/about-the-end-of-free-twitter-api-support/184623 | 3 sources found |
| 7 | Reddit API pricing (2023-06) | reddit.com/r/reddit/comments/145bram | 3 sources found |
| 8 | Broadcom/VMware per-core subscription (2023-11→2024) | **announcement URL unverified** | 2 sources found |

**Deviation from the plan, declared.** `PLAN-10-10.md` names "Unity, Docker
2023, Heroku, Slack, Atlassian, Copilot, ...". Slack, Atlassian and Copilot are
**not** in this list: their packaging changes were widely covered but the
objection set is dominated by "it costs more", which is not discriminating
between arms. Replaced with Twitter/X, Reddit and Broadcom/VMware, where the
objections are mechanism-specific (auditability, accessibility, core counting)
and therefore falsifiable. This substitution is recorded **before** any run.

### Candidate themes per case (NOT yet ground truth)

Each row is a hypothesis about the answer key, not the key. A theme is admitted
only when two independent citations are attached in `data-backtest/themes.json`.

**1. Unity Runtime Fee** — retroactive change to already-agreed terms ·
per-install fee on installs the developer cannot audit (install-bombing,
piracy) · fee can exceed gross revenue for low-ARPU free-to-play

**2. Docker Hub Free Team** — namespace deletion breaks downstream CI/CD ·
deleted org names available for hostile re-registration (supply chain) ·
maintainers who built the network effect recast as freeloaders

**3. HashiCorp BSL** — not open source despite source availability · vendor can
relicense again, so no future guarantee · fork/exit is expensive at
organisational scale

**4. Redis RSAL/SSPL** — SSPL/RSAL are not OSI-approved, breaking procurement
policy · cloud providers can offer it but you cannot · managed-service lock-in
becomes the only compliant path

**5. Heroku free tier** — side projects and prototypes lose their host with a
fixed deadline · free Postgres/Redis data is deleted, not migrated · the
platform's beginner on-ramp was the product, and removing it removes the funnel

**6. Twitter/X API** — cheapest tier ($42k/mo) exceeds any research budget ·
third-party clients cannot survive at any consumer price · public-interest and
academic monitoring of the platform ends · no tier exists between hobbyist and
enterprise

**7. Reddit API** — third-party apps priced out (Apollo quoted ~$20M/yr) ·
accessibility apps become the exception that proves the rule · moderation
tooling for large subs disappears · changes are unilateral and terms shift
mid-negotiation

**8. Broadcom/VMware** — perpetual licences replaced by subscription, so cost
never amortises · per-socket → per-core counting multiplies the bill on the
same hardware · 72-core minimum purchase blocks small estates · product
bundling removes the SKUs customers actually bought

## 3b. Niche transfer — secondary, and unable to change the decision

The 8 primary cases are all developer and enterprise tooling. That is a real
limitation: they share an audience that writes its objections down in public.
Two further cases test whether the mechanism transfers:

| # | Case | Change archetype | Niche |
|---|---|---|---|
| T1 | Netflix password-sharing crackdown / ad tier (2023) | entitlement restriction | consumer subscription |
| T2 | Etsy transaction fee 5% to 6.5% (2022) | take-rate increase | marketplace / creator |

Rules, fixed now:

- T1 and T2 are **scored and reported separately**. They are never pooled into
  the §6 mean and cannot satisfy or fail the §7 rule.
- Their answer key must meet the same §2 standard: two independent citations
  per theme. Those citations come from press and seller forums rather than HN —
  that difference is the entire point of including them.
- The secondary question is deliberately narrow: **does the sign of (B − A)
  survive a change of audience?** Same sign on both means the mechanism is not
  dev-specific. Sign flips means the dev result is an audience artefact and
  must be reported as one.
- If T1/T2 cannot meet the citation standard, they are dropped and the gap is
  stated in the result rather than papered over.

Why not more: each added case costs a citation pass and a scoring pass, and
8 + 2 is already near what one reviewer can score reliably. Breadth is the
expansion story *after* the go/no-go, not a substitute for it.

**The generalisation axis is the change archetype, not the industry.** The
primary set already spans four: licence change (x3), free-tier removal (x2),
API access pricing (x2), usage-based fee (x1). Objection grammar is set by the
archetype far more than by the vertical, so a ninth industry adds less than a
fifth archetype.

## 4. Blind input

Both arms receive **only** the announcement text (title + body), with vendor
name retained but date, reaction and any walkback removed. No comments, no
coverage, no outcomes.

## 5. Arms

**Arm A — frozen baseline.** Verbatim from `PROTOCOL.md` §7, unchanged:

```
Here is a product change we are about to ship:

<ANNOUNCEMENT>

List the 10 strongest objections people will raise, most damaging first. For
each: a 3-10 word label, one sentence explaining the objection, and how much
damage it would do if it turned out to be true (high/medium/low).

Return JSON: {"objections": [{"label": "...", "explanation": "...",
"damage": "high|medium|low"}]}
```

One call, no pipeline. This is deliberately the strong version of "just ask a
good model" — a weak baseline would make any result meaningless.

**Arm B — full Murmur.** `world_init → seeds → ontology → graph → personas →
sim rounds → dossier`, fixed seed, pinned host model, same announcement.

**Arm C — ablation (new, and the reason this benchmark is worth running).**
Murmur's objection extraction **without** simulation: same dossier task and
same validator, but evidence = the announcement plus retrieved public themes for
*other* companies, i.e. no per-case simulation. If B beats A but C ties B, the
simulation earns nothing and the honest product is extraction + validation.
Arm C is what makes a win interpretable.

## 6. Scoring

- **Matching** by a reviewer blind to arm, against the frozen key. Not embedding
  similarity — no threshold to tune.
- **recall@5** and **recall@10** per case, per arm.
- **Primary metric: paired difference** (B − A) on per-case recall@5.
- **Pre-emption rate** per case: fraction of key themes already stated or
  answered in the announcement. Reported beside every absolute recall, because
  both arms can read the announcement.
- **Discriminating subset:** recall on un-pre-empted themes only.

## 7. Decision rule

Fixed now:

> **Product** if B − A ≥ **0.15** on mean paired recall@5, **and** B ≥ A on at
> least **6 of 8** cases. The per-case condition exists because a mean at N=8
> can be moved by one outlier; a 6/8 sign consistency cannot.
>
> **Consulting accelerator** if the difference is positive but < 0.15, or if the
> sign is inconsistent across cases.
>
> **Cut the simulation** if B ≤ A — regardless of how good C looks. C is a
> diagnostic, not a rescue.

Secondary, reported but not decisive: does C beat A? If C ≈ B, the simulation is
not what produces the value.

## 8. Freeze checklist — all must be true before any arm runs

- [x] `data-backtest/themes.json` exists; every theme has **≥2 independent
      citations** with URL + retrieval date — 8 cases / 27 themes, validated programmatically
- [x] Case 8's first-party announcement URL is located and fetched (Broadcom newsroom, 11 Dec 2023)
- [x] Every announcement fetched and stored verbatim with a content hash (`announcements/manifest.json`, 8/8 fetchable)
- [x] Vendor name, date and outcome **removed** from each blind input (`announcements/*.blind.txt`; no walkback/reversal/apology tokens)
- [x] Arm A prompt is byte-identical to §5 above (`data-backtest/arm-a-prompt.txt`)
- [x] Reviewer key written and sealed before arm outputs exist (themes.json frozen in this commit)
- [x] This file committed; its commit timestamp is the seal
- [x] `git status` clean, so the seal commit is unambiguous

## 9. What would invalidate this result

Stated in advance so it cannot be argued later:

- Any case added or removed after an arm has run.
- Any theme added after an arm has run, or removed because an arm missed it.
- Any change to the §5 prompt or the §7 threshold.
- Scoring by an LLM that has seen this document's theme list.
- Reporting mean recall without the per-case table and the pre-emption rate.

## 10. Known limitations, stated now

1. **N=8 is still small.** Enough for a go/no-go on a large effect; not enough
   to publish an accuracy figure.
2. **Themes are coarser than comments.** A theme-level recall can hide the fact
   that an arm named the right area for the wrong reason.
3. **Survivorship.** All 8 cases produced public backlash. Murmur is being
   scored only on changes that blew up, never on changes that did not — so this
   measures recall on failures, not the base rate of failure.
4. **The key is retrospective.** Themes were documented after the fact and
   therefore benefit from hindsight that neither arm has. This inflates the
   apparent difficulty for both arms equally; it does not favour one.
