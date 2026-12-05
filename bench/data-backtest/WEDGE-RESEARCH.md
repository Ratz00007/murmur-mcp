# WEDGE-RESEARCH — Does anyone pay for independent accuracy evaluation?

**Status:** COMPLETE. Research only — no code touched.
**Date:** 2026-11-23.
**Question asked:** is there a paying market for *independent accuracy evaluation /
audits* of reaction-simulation or social-listening tools — as opposed to just buying
the software?

**Legend.** `[S]` = sourced, URL given. `[H]` = heuristic / inference / not retrievable —
an argument, not evidence. No buyer is listed without a traceable document.

---

## (a) Real buyers and programs

Eight, ordered by how close they get to "pays for an accuracy audit."

### 1. State of Nevada, Dept. of Tourism & Cultural Affairs — RFP 3426 / 3463
**This is the closest match found anywhere.** Title: *Integrated Marketing Research
Methodology Review*. Scope: hire an outside firm to review Kantar TNS's advertising-
effectiveness study and "determine, based on the methodology used, if the numbers
reported are valid," explicitly seeking "a non-biased assessment of the current
methodology and ROI numbers." Four-month term, 2017. [S](https://purchasing.nv.gov/uploadedFiles/purchasingnvgov/content/Bids/Documents/3426%20-%20Final.docx)
(sibling solicitation 3463, seven-month term: [S](https://purchasing.nv.gov/uploadedFiles/purchasingnvgov/content/Bids/Documents/3463%20-%20Final.docx))
> **Staleness caveat:** both URLs now return HTTP 404 and have no Wayback snapshot
> (`archive.org/wayback/available` → `{}`). The quoted scope text was recovered
> verbatim from the search index, not a live fetch. Treat the *buyer and program*
> as real, the URL as unverifiable-as-of-today. [H]

### 2. Anthropic × Accenture (Faculty) — embedded evaluation of frontier models
Not a procurement buyer, but the single largest disclosed payment for independent
evaluation: each side "expect[s] to invest at least $1 billion ... over the next five
years," covering red-teaming, alignment assessments, safeguard testing, with
employee-level access. Non-exclusive; Anthropic "will fund Accenture's work
directly." [S](https://www.anthropic.com/news/accenture-embedded-evaluation)
Anthropic itself concedes "there is also no settled system for funding independent
evaluation." [S](https://www.anthropic.com/news/accenture-embedded-evaluation)

### 3. Commonwealth of Virginia — AI Vendor Assessment Plan + EA-225 AI Standard
Procurement-level demand, but pushed onto the vendor. The Vendor Supplement has a
checkbox: *"Performance metrics validated: ☐ Yes – agency has tested with
representative data / ☐ Yes – independent validation conducted / ☐ No – relying on
vendor claims."* [S](https://www.odga.virginia.gov/media/governorvirginiagov/chief-data-officer/AI-Vendor-Assessment-Plan.docx)
The Enterprise Architecture standard requires AI systems to be "subject to Test,
Evaluation, Verification, and Validation (TEVV) review throughout the AI System
lifecycle" and "annually certified for trustworthiness." [S](https://www.vita.virginia.gov/media/vitavirginiagov/it-governance/ea/pdf/EA-Solutions-Artificial-Intelligence-Standard.pdf)
Virginia's joint legislative study recommends only a *limited pilot* of Independent
Verification Organizations, and flags vendor-paid verification as a central threat:
participants "raised concerns about vendor-paid verification," suggesting rotation,
random assignment, or pooled-fee structures instead. [S](https://dls.virginia.gov/commissions/jcots/Materials/2026_Independent%20Verification%20Organizations%20and%20AI%20Oversight%20in%20Virginia.pdf)
> Note the asymmetry: Virginia mandates that *someone* verify, but explicitly does
> not want the vendor to choose or pay the verifier. That is a market with no
> settled payer. [H]

### 4. Media Rating Council (MRC) — accreditation, ~100–110 products
The institutional precedent where the audit economy actually works. Accredited
services "must agree to ... submit to annual audits" and "pay for the audit costs
(internal & external)"; audits are performed by independent CPA firms and cover
"metering, survey or interviewing accuracy." [S](https://www.mediaratingcouncil.org/about-mrc/audit-and-accreditation-process)
Accreditation is renewed every year. [S](https://www.mediaratingcouncil.org/accreditation)
The Social Media Measurement Guidelines explicitly cover "consumer listening and
consumer sentiment" and recommend annual third-party certification — while stating
that for qualitative metrics the document "is not intended to standardize or mandate
definition of engagement." [S](https://mediaratingcouncil.org/sites/default/files/News/General-Announcements/Soc%20Guidelines%20v4.1%20Public%20Comment%20Version.pdf)

### 5. EU AI Act — notified-body conformity assessment
Statutory demand. High-risk systems must pass conformity assessment; for some
categories "assessment with a notified body is required" where harmonised standards
are not fully applied, and "the fees for testing and assessment activities shall be
levied on the provider." [S](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-43)
The Commission is launching "a call to increase EU evaluation capacity of AI models"
expected operational by 2027. [S](https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai)
Supply is the binding constraint — Team-NB warned that a shortage of qualified
reviewers would "massively hinder" the AI Act's application. [S](https://www.raps.org/resource/euro-roundup-notified-bodies-highlight-issue-that.html)

### 6. Tarrant County, TX — RFP 2019-159, Social Media Listening Platform
The archetypal social-listening buyer, and it buys **software**. It demands
"statistically valid sentiment and context analysis," "the highest accuracy
available," and Spanish/Arabic coverage, but its audit clauses are financial and
security audits (right to examine books, SSAE 16 SOC Type II from EY/Deloitte/
KPMG/PwC) — not accuracy validation of the sentiment engine. [S](https://www.tarrantcountytx.gov/content/dam/main/purchasing/Bids%20and%20RFPs/2019_Bids-RFPs/2019-159_RFP.pdf)

### 7. Port Authority of NY & NJ — RFP 6000000070, Social Media Listening Platform
Same pattern: it asks proposers to explain "how sentiment analysis is accomplished
and how misidentification is minimized" and its contractual audit rights are
SSAE-18 and Inspector-General financial audits. Software, not evaluation. [S](https://www.panynj.gov/content/dam/port-authority/pdfs/goods-and-services-pdfs/BIDDOC_6000000070.pdf)

### 8. UNHCR — RFP 193, Lot 1 Social Listening Tool
Software. Notably, the KPIs are "uninterrupted access," "account / technical
support," and "continued functionality" — there is no accuracy KPI at all. [S](https://www.unhcr.org/sites/default/files/2024-08/rfp-193-annex-a-terms-of-reference.pdf)

**Also observed (supply side, not buyers):** commercial evaluation-service vendors
already sell exactly this — Applause ("as an independent service provider — not a
model vendor grading its own homework"), [S](https://www.applause.com/ai-evaluation-and-benchmarking/)
Abaka AI at "$8 per red teaming eval ... $15 defensive coding,"
[S](https://www.abaka.ai/solution/model-evaluation-services-company)
Azumo at "$10,000 to $500,000 and above," [S](https://azumo.com/artificial-intelligence/ai-services/llm-model-evaluation)
and AI Superior's estimate of "$125K to $820K annually" for custom evaluation
projects. [S](https://aisuperior.com/cost-of-private-llm-evaluation-services/)

---

## (b) Audit or software?

| Buyer / program | Pays for audit/eval? | Who writes the check | Category |
|---|---|---|---|
| Nevada Tourism RFP 3426/3463 | **Yes** — the entire deliverable is a methodology/ROI validity review | Buyer, direct | Market-research measurement |
| Anthropic × Accenture | **Yes**, ~$1B+/side over 5 yrs | The evaluated party, direct | Frontier-lab safety |
| MRC accreditation | **Yes**, recurring annual | The evaluated vendor | Media measurement |
| EU AI Act notified bodies | **Yes**, statutory | The provider (by law) | Regulated high-risk AI |
| Virginia AI procurement | Checkbox exists; cost lands on vendor | Unsettled (study says: not the vendor) | Public-sector AI |
| Deloitte / EY / KPMG / PwC / TÜV | **Yes** — sold as a service line | Enterprise deployer | Enterprise AI assurance |
| Tarrant County, Port Authority, UNHCR | **No** — accuracy language is a requirement on the product, never a separate paid engagement | n/a | Social listening |

Supporting scale figures, all vendor/analyst-reported: Gartner sizes the AI
evaluation-and-observability platform market at roughly **$160–200M in 2025** and
forecasts 18% → 60% adoption by 2028. [S](https://www.splunk.com/en_us/pdfs/analyst-reports/gartner-market-guide-for-ai.pdf)
Grand View Research puts third-party AI assurance at **$922.8M in 2026 → $8.37B by
2033** (37% CAGR), with Accenture, BSI, Deloitte, EY, IBM, KPMG, PwC, SGS, TÜV
listed as key players. [S](https://www.grandviewresearch.com/industry-analysis/third-party-ai-assurance-services-market-report)
Capgemini finds 61% of enterprises actively measure "evaluation, security, risk,
and compliance" cost. [S](https://www.capgemini.com/wp-content/uploads/2026/11/AI_Economics.pdf)
Menlo Ventures counts "training data and services ($15.3B): ... expert data and
evaluations," with 91% of post-training builders using outside partners and 41%
using expert-data/evaluation platforms. [S](https://menlovc.com/wp-content/uploads/2026/11/menlo_ventures_enterprise_ai_report-2026-110326.pdf)
TestMu AI reports 77% of teams build agents they need to test but 37% "have no
systematic way to evaluate them." [S](https://itbrief.co.uk/story/most-teams-merge-ai-code-they-do-not-fully-understand)
The U.S. NTIA's accountability report records the same split: independent external
evaluations "may be necessary for the riskiest systems," while commenters priced
audits at "hundreds of thousands of dollars." [S](https://www.ntia.doc.gov/issues/artificial-intelligence/ai-accountability-policy-report/developing-accountability-inputs-a-deeper-dive/ai-system-evaluations/required-evaluations)

---

## (c) Go / no-go on the measurement wedge

**NO-GO as a revenue line.** The money for independent accuracy evaluation is real
and growing, but it is almost entirely *compliance- and safety-driven* and it flows
to frontier-model labs, regulated high-risk deployers, and media-measurement
accreditation — none of which describes Murmur. The social-listening market, which
is the adjacent surface, buys software and writes accuracy into product requirements
(Tarrant County, Port Authority) or omits accuracy KPIs entirely (UNHCR); no
social-listening RFP found commissions a separate accuracy audit, and the vendors
themselves publish non-comparable headline figures with no independent check — 8 of
16 vendors state an accuracy number, none pairs it with an independent test, and no
current independent head-to-head against human labels exists. [S](https://syncly.app/blog/ai-sentiment-analysis-accuracy-what-vendors-disclose-(2026))
Where buyers *do* pay for validity, it is for measurement of spend and outcomes
(Nevada's ROI-methodology review; MRC accreditation), not for whether a simulation
recovers real objections. And the demand-side gap is compounded by Murmur's own
result: BACKTEST-5 found the full pipeline does not beat a frozen single-prompt
baseline (B − A = −0.021 on mean recall@5), so an accuracy-evaluation product would
be certifying a method that currently has no demonstrated edge to certify.
[S](bench/data-backtest/RESULT.md) Keep the pre-registration, sealed keys, and blind
scoring as *credibility artifacts* — they are genuinely differentiating collateral in
RFPs that ask for accuracy disclosure — but do not staff or price a paid audit
business around them. The only honest adjacent move is regulatory: respond as an
IVO-style evaluator to Virginia's recommended pilot or California's SB 813 regime,
which is a different company serving a different category, not a wedge for murmur.
[H]

---

## What would change the answer

- A social-listening or brand-tracking RFP that *line-items* an independent
  accuracy/validation engagement. None found across Tarrant County, Port Authority,
  UNHCR, WHO RFP 280-2022, UNICEF LRPS-2026-9206201, City of Durham, US VA RFI
  VA-26-00060732, Sell2Wales, Find-Tender UK, or FRBNY's sentiment-analysis RFP. [H]
- Any published independent benchmark for forecasting / scenario-planning tools.
  Vendors self-report ("95% predictive accuracy," "99% prediction accuracy") with no
  external verification. [S](https://www.buynomics.com/commercial-challenges/market-scenario-planning)
  [S](https://www.simio.com/) — absence of evidence, not evidence of absence. [H]
- A settled payer. Virginia's own study concludes the field has not resolved "who
  pays for and selects the verifier," which is precisely the problem that makes the
  category hard to monetize. [S](https://dls.virginia.gov/commissions/jcots/Materials/2026_Independent%20Verification%20Organizations%20and%20AI%20Oversight%20in%20Virginia.pdf)

## Negative findings worth recording

- Searching procurement for *simulation-tool* accuracy benchmarks returned academic
  papers and vendor marketing, zero buyer programs. [H]
- Identity-resolution is the one adjacent measurement market where buyers were
  explicitly told to demand independent validation of quality (match rate vs match
  quality), showing the pattern is possible — but it is an ad-tech measurement
  market, not social listening. [S](https://arxiv.org/html/2611.23851)
- Sentiment-analysis reliability research independently confirms the gap is real:
  inter-rater agreement among humans was only fair, and bespoke tools disagreed on
  the same dataset. [S](https://arxiv.org/pdf/2610.10318) [S](https://arxiv.org/pdf/2410.14626)

---

## Competitor depth (validated)

Compiled 2026-11-23 by R2. Same legend: `[S]` sourced with URL, `[H]` hypothesis.
The six vendors named in the Wave-0 plan, plus the two incumbents. **No product was
trialled; every accuracy figure below is the vendor's own claim.** The table is kept
separate from section (a) because section (a) asks *who buys evaluation* — this
section asks *what the evaluated products say about themselves*.

| Vendor | Published pricing | Claimed method | Publishes outcome accuracy / backtest? | Evaluation or audit offering |
|---|---|---|---|---|
| **MiroFish.us** (hosted service over the open-source MiroFish project) | Starter $2.99/mo (10 credits), Pro $9.99/mo (50), Power User $19.99/mo (150), Unlimited Monthly $29.99/mo. No free tier; ~$0.30–$0.13 per prediction; unused credits do not roll over. [S](https://mirofish.us/pricing) | 24 stakeholders cast from the scenario, 3 rounds of reaction, report written from the transcript. 74 model calls/run on gpt-4o-mini, ~29 s, ~$0.0123 compute cost. [S](https://mirofish.us/research/what-an-ai-prediction-costs) | **No — and it says so explicitly.** "We have never scored a prediction against what actually happened ... no calibration data: no archive of predictions checked against outcomes, no measured hit rate." Its published research covers *cost* and *user conversion* (17,974 registered users, 126 paying), not accuracy. [S](https://mirofish.us/limitations) [S](https://mirofish.us/research) | None found. It publishes an annotated public example report that shows its own errors, plus the limitations page — seller disclosure, not a paid eval/audit engagement. [S](https://mirofish.us/) |
| **Artificial Societies** (`societies.ai`) | Not published. Pricing/demo page offers demo booking only; no tiers. A $40/mo Pro tier and a "Radiant" enterprise tier reported in Mar 2026 no longer appear on the site as of Nov 2026. [S](https://societies.ai/pricing) [S](https://fish.dog/news/artificial-societies-pricing-in-2026-no-published-price-demo-only) | AI personas built from anonymised real-world profiles and conversations, connected into mapped influence networks; 12–3,500 personas per society, one society per audience. Method originates from a published large-scale AI-society paper. [S](https://societies.ai/) [S](https://societies.ai/eval) | **Yes — at survey-opinion level, not at crisis-reaction level.** 89.6% top-line accuracy across 1,000 surveys vs a 91% human self-replication ceiling; 87% demographic-split; 93% open-response richness. A separate public benchmark scores 11 validity tests against nine off-the-shelf LLMs (TVD 0.08 vs 0.31 for the best LLM; 2,796 synthetic respondents / 68,280 answers). Artificial Societies states it has **published no measure of how accurately its societies reproduce crisis reactions or spread**. [S](https://societies.ai/eval) [S](https://societies.ai/benchmark) | It publishes its validation framework and benchmark so the same tests can be applied to any simulation — an open method, not a sold audit. No standalone paid audit found. |
| **Aaru** (`aaru.com`) | Not published. Sales-led enterprise: contact form, then a scoped pilot around one real decision. A third-party roundup estimates usage-based ~$0.08 per simulation; that figure does **not** appear on aaru.com and is unconfirmed. [S](https://aaru.com/contact) [S](https://theairankings.com/best-ai-synthetic-research/) | Simulated populations "grounded in real-world behavior and outcomes"; each agent responds individually, producing queryable microdata (preferences, objections, behaviours). Core row-level behavioural-trajectory model is stated to be not a language model. [S](https://aaru.com/) [S](https://aaru.com/publications/population-simulation-at-the-replication-floor-summary) | **Yes — the most detailed public result in this set.** Sep 24 2026 evaluation: 2,993 questions / 13,727 answer shares / 186 studies / 9 industries. Mean observed TVD **7.62 pts**, **5.98** after sampling adjustment, MAE 3.53 pts, Pearson r 0.970, 92.4% of brand pairs ordered as in a credit-card purchase panel vs 77.8% for the survey. Benchmarked against a "replication floor" of 2.3–12.0 pts between repeated human surveys. Also reports a self-error predictor (AUROC 0.845 vs 0.736 published best). Caveats as stated by Aaru itself: vendor-run, not peer-reviewed, some confidential data sources removed for the test. [S](https://aaru.com/publications/population-simulation-at-the-replication-floor-summary) | Publishes the full methodology and reference list, and has announced an EY alliance. No standalone audit/evaluation product found. |
| **Crowdglass** (`crowdglass.com`) | Pilot **$2,500** with a 48-hour turnaround, including response-variant testing; retainer **$7,500/mo** with same-day turnaround. The only simulation vendor in this table whose page states both price and turnaround. [S](https://crowdglass.com/) [S](https://societies.ai/guides/crisis-simulation-tools) | 88 AI stakeholders reacting over 20 rounds on a simulated social network; phrase-level attribution; output is ranked scenarios, surfaced narratives and evidence trails. Says it is built on OASIS and CAMEL-AI research. Calls its output "scenario analysis rather than prediction". [S](https://crowdglass.com/) | **Weak, and no number.** "5 real-world crises backtested" and "every crisis in the library has been validated against real-world outcomes"; the homepage publishes **no accuracy figure** for those backtests. [S](https://crowdglass.com/) [S](https://societies.ai/guides/crisis-simulation-tools) | All plans include "full model-risk disclosures and evidence trails" — the closest artifact here to an audit trail, produced by the seller. No separate paid evaluation/audit engagement found. |
| **Prehearse** (`prehearse.ai`, by Uptrail) | Not stated on any of the three pages read (homepage, how-it-works, Note 7 demo). Services-first: "request a rehearsal", invited pilot access, contact mitsi@prehearse.ai. NB: an unrelated consumer iOS app also named Prehearse publishes $39.99/yr — different company, different product. [S](https://prehearse.ai/how-it-works) | Seven stakeholder archetypes (journalist, activist, investor, regulator …) inspected and approved before launch; personas react on Twitter/X across a 72-hour timeline; each scenario runs three times so a theme present in every run earns more confidence. Tagline "Rehearsal, not prediction". [S](https://prehearse.ai/how-it-works) | **Yes — and it is the closest structural analogue to murmur's BACKTEST-5.** Theme coverage against the real event's first 72 hours, published for 10 historical rehearsals, ranging **60%–100%**: Samsung Galaxy Note 7 = 60% (6/10 themes), CrowdStrike outage = 80%, Woolworths/Coles = 85%, Netflix password crackdown = 100%, Bud Light = 100%, Block/Square layoffs = 11/11, Google 12,000 layoffs = 10/10. Self-reported and retrospective; the Note 7 figure is labelled "estimated from a benchmark run". [S](https://prehearse.ai/) [S](https://prehearse.ai/demos/samsung-note7-recall) | None for sale. The 10 historical demos are public with no login and function as an inspectable evidence surface — i.e. self-evaluation as marketing collateral. |
| **Brandwatch** (incumbent; Cision) | Quote-only at brandwatch.com ("standard to enterprise plans"). Public-sector itemised list (Cision G-Cloud 15, dated 13 Nov 2026): Consumer Research from **£10,800/yr** for 5 queries (Premium £21,000; Enterprise £37,200 at 10), plus **required** onboarding £2,625–£6,000; cheapest standalone Listen **£7,290/yr**; Social Media Management from £10,800/yr; research reports £7,500/£15,000/£22,500 one-off; expert hours £200/hr. Vendr median buyer contract **$50,000/yr** (40 purchases, Feb 2026). [S](https://www.brandwatch.com/plans) [S](https://updately.ai/blog/brandwatch-pricing-2026) | Real-mention listening over 100M+ sources with Iris generative/agentic AI summaries, custom classifiers, image and video recognition. **It does not simulate reaction** — its crisis page measures live reaction once the story is already public. [S](https://www.brandwatch.com/use-cases/crisis-management/) | **Not applicable to simulation** — it reports real conversation, so there is no forecast to score. No accuracy/backtest figure found on its crisis page. | Analyst services exist but are deliverables, not independent evaluation: written research reports (£7,500–£22,500) and expert hours (£200/hr). Third-party roundups describe Brandwatch/Talkwalker reporting as "audit-ready"; that is auditing your own coverage of record, not auditing a model. [S](https://updately.ai/blog/brandwatch-pricing-2026) |
| **Talkwalker** (Lumen by Talkwalker; Hootsuite-owned) (incumbent) | Quote-only; Core / Analyze / Business, unlimited users on all. UK G-Cloud 15 (Jan 2026) itemises **£20,790–£137,940/yr** across four packages plus a required services package of at least **£5,000**; add-ons priced separately (1M extra results £960, custom AI classifiers £3,480, Quick Search £5,430/user). Vendr median **$13,298/yr** on a small sample. Two free products exist: Talkwalker Alerts and 7-day Free Social Search. [S](https://www.talkwalker.com/pricing) [S](https://updately.ai/blog/talkwalker-pricing-2026) | Same class as Brandwatch: real-conversation listening across 30+ social platforms, 300 review sites and 150M websites in 187 languages, Blue Silk AI sentiment/themes, AI Agent, LLM Insights. No simulated reaction. [S](https://www.talkwalker.com/pricing) | **Not applicable to simulation.** It publishes data-coverage claims ("30% more relevant data", 150M sources) — marketing metrics, not outcome accuracy. | Implementation includes a **Project Audit** phase (24–30 hours per the G-Cloud price document) which audits the *client's own listening setup*, not a model's validity. SOC 2 Type II and third-party pen tests cover security compliance. No AI-accuracy audit found. [S](https://assets.applytosupply.digitalmarketplace.service.gov.uk/g-cloud-14/documents/718449/795951201329017-pricing-document-2024-05-07-0825.pdf) |

### Notes, conflicts and gaps

- **Two MiroFish storefronts with different prices.** `mirofish.us` ($2.99–$29.99/mo,
  24 agents × 3 rounds, ~30 s, gpt-4o-mini, run by "Zinedine") and `mirofishai.org`
  ($14.99/$39.99/$69.99/mo, 17/45/80 predictions per month, 30 MB upload, ~5 min)
  are separately operated hosted services over the same open-source project, and
  their price cards disagree. The Wave-0 plan's "$14.99/mo" figure is the `.org`
  card. [S](https://mirofish.us/about) [S](https://mirofishai.org/pricing)
- **"Artificial Societies/Aaru" in the plan is two different companies.** Artificial
  Societies = London/Cambridge, YC W25, ~$4.9M Point72, networked social-spread
  simulation. Aaru = New York, Redpoint-led Series A, behaviour/outcome simulation,
  EY alliance. Kept as separate rows because their published evidence differs
  materially. [S](https://theairankings.com/best-ai-synthetic-research/)
- **No two numbers in the accuracy column are comparable [H].** They measure
  different quantities on different question sets: survey-distribution overlap
  (Artificial Societies), TVD against published surveys (Aaru), theme coverage
  against a 72-hour window (Prehearse), and "crises backtested" with no figure
  (Crowdglass). None answers "did the predicted objection themes match the ones
  that actually appeared" — the exact question BACKTEST-5 asked. This is a
  hypothesis about the category, not a defect claim against any vendor.
- **Seller disclosure is not independent evaluation.** MiroFish.us's limitations
  page and Crowdglass's "model-risk disclosures" are produced by the seller.
  MiroFish itself writes: "Anyone quoting an accuracy rate for a tool like this —
  ours or a competitor's — is quoting something nobody has measured."
  [S](https://mirofish.us/limitations)
- **No head-to-head or independent benchmark found** across these seven vendors as
  of 2026-11-23; every accuracy figure above is the vendor's own.
  [S](https://societies.ai/guides/crisis-simulation-tools)
- **Incumbent pricing is much larger than the simulation tier.** Brandwatch and
  Talkwalker contracts run £7,290–£137,940/yr (Vendr medians $13k–$50k/yr) while the
  simulation tools sit at $2.5k–$7.5k per engagement or ~$3–30/mo self-serve. That
  gap is consistent with the wedge being sold into the software budget of a
  listening team rather than as a standalone enterprise line. [H]

### Relevance to the Gate 0 question [H]

None of the seven sells a purchasable independent accuracy evaluation of reaction
simulation. What exists instead: Artificial Societies' and Aaru's public
self-evaluations, Prehearse's public historical-rehearsal demos, and incumbent
configuration/setup audits (Talkwalker Project Audit, Cision research reports) that
audit a client's project rather than a model. This is supply-side context only —
whether anyone *buys* such an evaluation is answered by section (a) above, whose
conclusion stands unchanged: the paying demand found is compliance-, safety- and
media-measurement-driven, not reaction-simulation-driven.

