# Objection Dossier — twitter-api (v1)

> A structured set of arguments against shipping, generated from a simulated run. Not a prediction. Take the objections, test the top ones with a real human, and ship or stop on what you learn.

## The objections, most damaging first

### 1. Research and public-interest monitoring get priced out — blast radius: HIGH

The announcement replaces free v2/v1.1 access with 'a paid basic tier' and publishes no price, no cap, and no research exemption, so every non-commercial user of Twitter data faces an unquantified wall on February 9. A computational social-science lab reports a decade of published work on misinformation, disaster response, and public health now depends on whatever that tier permits (po_3), and the simulation's most engaged critic argues election integrity, disaster response, and human-rights documentation have no enterprise budget line (po_10). Once the data sits behind a paywall, the loss compounds: independent verification of platform claims becomes impossible because the underlying record is no longer reproducible (po_8, po_13). This is not an app inconvenience; it removes an entire evidence base for holding power accountable.

*Threatens:* Cutting off free API access on February 9 without a documented, affordable academic and public-interest access path.

*Evidence:* `po_3`, `po_10`, `po_15`

### 2. No tier exists between hobbyist and enterprise — blast radius: HIGH

The announcement describes exactly two states: free access that ends, and a paid basic tier whose economics are unknown. Small operators read that as a lockout rather than a price hike, because there is no proportional rung for a side project or a small SaaS that pulls mentions for support routing (po_5). The simulation's pragmatic skeptics repeatedly ask for the one thing the announcement refuses to give: a per-call rate, a request cap, and a migration window for existing integrations (po_1, po_2). When the only options are 'shut down' or 'enterprise contract', the middle of the ecosystem is deleted, and the population's stance on Twitter turns steadily more hostile across the run.

*Threatens:* Shipping a single paid basic tier with no lower-cost rung for indie developers, side projects, and small businesses.

*Evidence:* `po_5`, `po_1`, `po_2`

### 3. Undisclosed price and limits make the change unplannable — blast radius: HIGH

Every practical objection in the simulation reduces to missing information: 'zero pricing: no per-call rate, no cap, no v1.1 migration window' (po_1) and 'there is nothing to model against' (po_2). Teams cannot budget, migrate, or decide whether to rebuild because the load-bearing numbers are promised only 'next week' while the cut-off is fixed. That asymmetry is what turns a policy change into a credibility event: the measured controversy score is 48 ('contested') and engagement skews negative, yet there are no escalation chains because the audience cannot even argue about a concrete number yet. Shipping the deadline before the rate card converts uncertainty itself into the story.

*Threatens:* Enforcing the February 9 cut-off before publishing price, caps, and migration terms.

*Evidence:* `po_1`, `po_2`, `po_7`

### 4. Third-party clients and bots cannot survive the transition — blast radius: MEDIUM

The people who feel this first are the builders who ran services on the free API: 'I run three bots and a dashboard on this API... February 9 is a kill date, not a migration plan' (po_6), and casual users watching their favourite client go quiet (po_4, po_16). Even if a basic tier is eventually affordable, the announcement provides no bridge: no grace period, no grandfathering of existing integrations, and no published limits to design against. Losing these clients degrades the platform's own surface area, since third-party clients historically drove a large share of daily engagement and accessibility tooling.

*Threatens:* Withdrawing free API access without a transition path or grandfathering for existing third-party integrations.

*Evidence:* `po_6`, `po_4`, `po_16`

### 5. Fixed deadline leaves no migration runway — blast radius: MEDIUM

The cut-off is stated as a date with no phased rollout: 'Start archiving everything you need from the free API now. Feb 9 isn't a negotiation; it's a cliff. Assume no grace period until they publish the actual limits' (po_7). A small SaaS already concludes that February 9 'gives us no time to rebuild' (po_5). Compressing discovery, budgeting, re-architecture, and testing into one announcement cycle punishes precisely the responsible operators who asked questions first, and it rewards last-minute scrambling. A credible change would publish terms well before the switchover and hold a buffer for migrations.

*Threatens:* Imposing an immediate hard cut-off rather than a published transition schedule with a grace period.

*Evidence:* `po_7`, `po_5`, `po_1`

### 6. Reproducibility of published research breaks silently — blast radius: MEDIUM

This is the narrowest but hardest-to-reverse objection: 'A decade of published findings cannot be re-run if the underlying data sits behind a paywall we cannot afford' (po_8), and 'independent verification of platform claims depends on data access that a basic tier may not grant at all' (po_13). Unlike an app that can pivot to another API, prior findings cannot be retroactively reproduced once the corpus is fenced. The damage is delayed and therefore easy to dismiss in a launch review, but it permanently weakens the evidentiary value of every study built on this data.

*Threatens:* Removing the access that makes past and future platform research independently verifiable.

*Evidence:* `po_8`, `po_13`, `po_3`

## The critic who hates this most

**@samwhitaker**: "A paywall does not only break apps, it blinds the public record."

## The counter-case — why ship anyway

There is a real case for shipping anyway. Hosting and serving a trillion-tweet corpus at billions of new tweets per week is genuinely expensive, and an unrestricted free tier is not obviously sustainable; a paid basic tier is a conventional way to align cost with usage and fund 'fast & comprehensive access'. The announcement explicitly promises details next week, so judging the final economics from a teaser risks over-stating the harm. Some developer segments will simply pay a modest fee and continue, and a paid model can reduce spam and abuse that free access enabled. Finally, the platform retains the right to set terms for its own infrastructure, and enterprises that depend on it can budget accordingly. The honest weakness in that case is that none of it addresses the non-commercial and small-operator segments, which is why the objections above still rank higher.

## The weakest load-bearing claim

**Claim:** A paid basic tier can be priced and capped so that it preserves the existing hobbyist and research ecosystem while covering platform costs.

**Breaking question:** Has Twitter committed in writing to a per-call rate, a monthly cap, and a research/academic access path that a typical grant or side project can afford?

## Test plan — five questions for a real human, ranked

1. **What is the published per-call price, monthly request cap, and included endpoint scope of the basic tier, and when will it be published relative to February 9?**
   - Decides: Decides whether the change is a manageable price adjustment or an unplannable lockout for small operators.
   - Do not ship if: The rate card is absent, unaffordable for small projects, or published after the cut-off date.
2. **Does the basic tier include a documented academic, public-interest, or non-commercial access path, and at what cost?**
   - Decides: Separates a monetisation change from the elimination of public-interest monitoring and reproducible research.
   - Do not ship if: No such path exists, or its cost exceeds a typical research grant line item.
3. **Is there a grace period or grandfathering for existing free-tier integrations and third-party clients?**
   - Decides: Determines whether current builders can migrate or must shut down on the deadline.
   - Do not ship if: Existing integrations are cut off abruptly with no migration window.
4. **Will v1.1 receive a defined deprecation timeline, and which endpoints move with it?**
   - Decides: Tells us whether legacy consumers face a hidden second cliff beyond v2.
   - Do not ship if: v1.1 support ends without a published migration path or timeline.
5. **What abuse, spam, or terms-of-service goals does the paywall serve, and can those be met without removing free access?**
   - Decides: Tests whether the change is a genuine cost decision or a pretext that could be addressed more narrowly.
   - Do not ship if: The same goals can be met with rate limits or enforcement while keeping a free tier.

---
*Method: Murmur adversarial-critic mode. Personas are invented, sentiment is lexical, the projection band is slope sensitivity. See METHODOLOGY.md. Every post id above resolves in this world's database; every number was verified against the run.*