# Objection Dossier — heroku-free-tier (v1)

> A structured set of arguments against shipping, generated from a simulated run. Not a prediction. Take the objections, test the top ones with a real human, and ship or stop on what you learn.

## The objections, most damaging first

### 1. Real paid stacks cost far more than the headline — blast radius: HIGH

Heroku presents $7 dynos and $9 Postgres as low-cost continuity, but practitioners immediately ran the real numbers. Priya's breakdown adds bandwidth and backups on top of the advertised floor and concludes the word low-cost needs context (po_7); Darius models a seed-stage staging stack as several times the advertised floor once Redis and add-ons are included (po_22). Maya's line that paying would be defensible if leaving were not priced like a breakup captures the sense that exit friction, not the monthly rate, is the true cost (po_20). If the cheapest realistic stack is several times the advertised floor, the migration message reads as bait-and-switch and pushes users to competitors during the November window.

*Threatens:* Proceeding with the November 28 shutdown while marketing the paid tiers as a low-cost substitute for the free plans.

*Evidence:* `po_7`, `po_22`, `po_20`

### 2. Inactive-account deletion risks permanent data loss — blast radius: HIGH

The October 26 deletion policy is the least reversible item in the announcement. Grace flags that teams will lose track of who owns which resources and urges exports well before the deadline (po_17); Tom's summary shows the deletion date is already circulating as a hard cutoff (po_6). Maya calls it the quiet part, noting that people who built things and wandered off will discover too late what storage meant (po_3). One missed email or one app left under a departed teammate's login then becomes destroyed work and a lasting reputational wound.

*Threatens:* Starting the inactive-account deletion wave on October 26 exactly as written.

*Evidence:* `po_17`, `po_6`, `po_3`

### 3. The public roadmap has no triage commitment — blast radius: MEDIUM

The GitHub roadmap is the announcement's only forward-looking artifact, and critics immediately tested its accountability rather than its existence. Priya said she would watch issue response times because visible comments are the only commitment on offer (po_8); Grace sharpened that into a demand for median response time before treating the roadmap as binding (po_16). Sofia's invitation to file civil issues about migration tooling only works if someone answers them (po_24). A repo that accumulates issues without triage converts a transparency win into evidence of indifference.

*Threatens:* Launching the public roadmap as the centerpiece of the transparency pledge.

*Evidence:* `po_8`, `po_16`, `po_24`

### 4. The student and nonprofit offer is an unfunded promise — blast radius: MEDIUM

The consolation offer arrives without a number or an application form. Lena hoped Heroku would actually fund it instead of announcing it at a conference (po_5); Priya dismissed a Dreamforce-announced program with no form and no price as a press release until it isn't (po_11). Noah is already asking whether the student track is open now or still deferred (po_14). Shipping a placeholder invites the same cynicism the free-tier removal produced.

*Threatens:* Announcing the student and nonprofit program as mitigation for ending the free plans.

*Evidence:* `po_5`, `po_11`, `po_14`

### 5. The abuse rationale may mask a monetization motive — blast radius: MEDIUM

The fraud-and-abuse justification is plausible but easy to weaponize. Maya reads the move as Salesforce seeing the spreadsheet and handing her the abuse bill (po_2); Priya translates mission-critical as accounts that pay mattering more than accounts that don't, badly communicated (po_9). The announced price ladder shows the monetization reading is at least partly true. If abuse remains the primary public frame without publishing any abuse metrics, the explanation will look like cover for a price increase.

*Threatens:* Keeping fraud and abuse management as the lead rationale in customer communications.

*Evidence:* `po_2`, `po_9`, `po_7`

### 6. Sentiment drifts downward and the criticism stays shallow — blast radius: MEDIUM

The recorded run is small but consistent: Heroku's entity sentiment fell from 0.26 in round 1 to -0.14 in round 2 and recovered only to 0.08 in round 3, with a projection of -0.11 and -0.20 for rounds 4 and 5. Momentum is steady and escalation chains are zero, so this is not a firestorm; polarization is 0.25 and labelled low-stakes. The risk is that a broad, shallow negative drift hardens into settled belief before the roadmap or the student program can land, and each successive post sharpens the critique (po_9, po_20, po_22).

*Threatens:* Scheduling the roadmap and student-program follow-through late in the news cycle.

*Evidence:* `po_9`, `po_20`, `po_22`

## The critic who hates this most

**@mayabuilds**: "Paying Heroku would be defensible if leaving weren't priced like a breakup."

## The counter-case — why ship anyway

The free tier was never viable: Heroku's own announcement concedes that product, engineering, and security spent extraordinary effort managing fraud and abuse, and an unpaid compute surface is an open invitation to exactly that. Charging from $7 for a dyno that stays awake plus certificate management remains cheap against running your own overnight SRE rotation, and the public roadmap plus the Cloud Native Buildpacks commitment give the community durable artifacts rather than slogans. Deleting genuinely dormant accounts also protects the users who remain from an abused, degraded network. The honest version of this change is uncomfortable but coherent, and delaying it would not make the underlying economics disappear.

## The weakest load-bearing claim

**Claim:** Publishing the roadmap on GitHub makes Heroku accountable to the community.

**Breaking question:** Which named role owns roadmap issue triage, and what response-time SLA is published alongside it?

## Test plan — five questions for a real human, ranked

1. **What is the measured all-in monthly cost of a minimal always-on Heroku stack (dyno plus Postgres plus Redis plus expected bandwidth) compared with the $7/$9/$15 headline?**
   - Decides: Decides whether the migration message can stay price-first or must be paired with a bridge discount or migration credit.
   - Do not ship if: The real minimum comfortably exceeds the advertised floor and there is no migration credit, in which case the November 28 shutdown should be delayed until the pricing message is credible.
2. **Under the inactive-account policy, has any real account actually been deleted, and did export tooling and notice reach its owners in advance?**
   - Decides: Decides whether the October 26 deletion wave is safe to run or must be paused for a verified notice-and-export path.
   - Do not ship if: Notice bounced or exports were unavailable for even a sample of dormant accounts, which should halt deletions immediately.
3. **Is there a named owner and a published response-time SLA for issues filed against the public roadmap?**
   - Decides: Decides whether the roadmap counts as an accountability artifact or as a one-way announcement channel.
   - Do not ship if: No owner or SLA exists, in which case the roadmap should not be presented as a two-way commitment.
4. **Does the student and nonprofit program have funded slots, eligibility rules, and a live application form?**
   - Decides: Decides whether the program is a substantive bridge for displaced learners or a deferred press release.
   - Do not ship if: Funding and the form are still unresolved, in which case the program should be removed from the announcement rather than overpromised.
5. **Among users who begin migrating after the announcement, what share convert to paid, and where does the rest go?**
   - Decides: Decides whether the change is a revenue-neutral focus move or an accelerated churn event that hands competitors the hobby segment.
   - Do not ship if: Early cohorts show near-zero paid conversion with measurable migration to rival platforms, which would argue for a discounted bridge tier before shutdown.

---
*Method: Murmur adversarial-critic mode. Personas are invented, sentiment is lexical, the projection band is slope sensitivity. See METHODOLOGY.md. Every post id above resolves in this world's database; every number was verified against the run.*