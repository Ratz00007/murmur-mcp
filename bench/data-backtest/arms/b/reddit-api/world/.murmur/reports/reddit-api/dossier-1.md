# Objection Dossier — reddit-api (v1)

> A structured set of arguments against shipping, generated from a simulated run. Not a prediction. Take the objections, test the top ones with a real human, and ship or stop on what you learn.

## The objections, most damaging first

### 1. Third-party apps become uneconomic — blast radius: HIGH

At the announced per-call rate, a popular client is not paying a small fee, it is handing over more money than it makes. The clearest evidence is that Apollo, Sync and Reddit is Fun concluded the pricing does not work and chose to close instead. A bill that scales with usage the developer does not control converts a product decision into a shutdown order. Po_3 states the arithmetic bluntly and po_8 names the mechanism; po_5 shows the casual users who leave with them.

*Threatens:* The decision to charge third-party apps per API call rather than offering a sustainable paid tier.

*Evidence:* `po_3`, `po_8`, `po_5`

### 2. Developers cannot audit the meter — blast radius: HIGH

The price is billed on a counter Reddit holds and developers cannot inspect, so no app can forecast its own costs or prove it was charged correctly. Po_7 says the analytics are a black box while the bill is real; po_16 asks whose counter you trust; po_18 adds that a business cannot run on a meter it cannot read. Even a willing payer is being asked to accept the vendor's word as the invoice.

*Threatens:* Whether the paid tier can be sold as a legitimate enterprise product with verifiable usage accounting.

*Evidence:* `po_7`, `po_16`, `po_18`

### 3. Moderation capacity collapses on mobile — blast radius: HIGH

Moderation is where the change bites first: po_1 describes a large community whose bot stack now sits inside the metered band, and po_11 explains that mobile mod traffic has nowhere to go once third-party clients die. Po_2 records the same worry that queues will fill faster than first-party tools arrive. Communities cannot absorb that gap voluntarily, so the likely outcome is subs going private rather than moderating for free under a worse tool.

*Threatens:* Whether Reddit can enforce the new limits before first-party mobile moderation replaces third-party capacity.

*Evidence:* `po_1`, `po_11`, `po_2`

### 4. Terms can change again at will — blast radius: HIGH

The announcement protects mod tools and bots with statements rather than contract language, and it replaces the Data API Terms in the same breath. Po_10 argues a promise in a blog post is policy, not a guarantee; po_22 warns the same machinery can narrow the bot exemption later; po_15 notes the exemption never says which tools or volumes. Developers are being asked to invest against protections that expire the day the terms change.

*Threatens:* Whether any negotiated exemption should be treated as durable when the terms can be replaced unilaterally.

*Evidence:* `po_10`, `po_22`, `po_15`

### 5. Accessibility carve-out proves the harm — blast radius: MEDIUM

The accessibility exemption is the announcement conceding that the price would break users who cannot pay, then charging everyone else anyway. Po_17 calls the carve-out the tell; po_23 observes that three negotiated exemptions means three groups had to fight for access; po_14 shows what an unofficial contact-us arrangement is worth in practice. A waiver for the vulnerable is evidence the pricing is not survivable as written.

*Threatens:* Whether to keep the exemption as a discretionary waiver rather than a contractual right.

*Evidence:* `po_17`, `po_23`, `po_14`

### 6. Free-tier limits throttle small tools — blast radius: MEDIUM

The free band looks generous until you notice the unauthenticated limit is a wall for small utilities that never adopted OAuth. Po_4 makes that point directly, and po_6 shows a volunteer moderation bot crossing the limit quickly and becoming metered. Small tools are squeezed from both sides: too big for the free tier, too small for the enterprise one.

*Threatens:* Whether the free tier is genuinely open to small independent tools or only to those already using OAuth.

*Evidence:* `po_4`, `po_6`

## The critic who hates this most

**@mayachen**: "Apollo shutting down is not a failing app making a business choice. It is Reddit choosing to tax a product into oblivion."

## The counter-case — why ship anyway

Reddit is not wrong that free access for unlimited commercial scraping was never sustainable, and a per-call price for heavy usage is how every major platform eventually charges. A free tier with a documented limit keeps small and non-commercial tools alive, and the accessibility and moderation carve-outs show the company is trying to protect the users who cannot pay. Developers deserve predictability, but platforms also deserve a business; a well-signposted paid tier with published accounting would be a reasonable outcome for anyone building something Reddit actually wants to exist.

## The weakest load-bearing claim

**Claim:** The exemptions for moderators, bots and accessibility apps will hold for the communities that depend on them.

**Breaking question:** Are those protections written into the terms, and do the named tools actually work at the free limits?

## Test plan — five questions for a real human, ranked

1. **Can an independent developer compute its monthly API bill from counters Reddit publishes?**
   - Decides: Separates an auditable paid tier from a meter only the vendor can read.
   - Do not ship if: If the bill cannot be estimated without Reddit's internal numbers, the pricing is not a product.
2. **Will the bot stack used by a large community still function inside the free limits?**
   - Decides: Decides whether the moderation exemption is real or rhetorical.
   - Do not ship if: If essential mod tools exceed the free band, enforcement should wait for replacements.
3. **Does the accessibility exemption name the clients and users it covers in writing?**
   - Decides: Distinguishes a contractual right from a discretionary waiver.
   - Do not ship if: If coverage is only a promise, users who depend on it are being handed a shutdown date.
4. **Can moderators clear their queue in the first-party mobile app today?**
   - Decides: Tests whether the transition timeline matches the reality on the ground.
   - Do not ship if: If mobile moderation is materially worse, delaying the cutoff is the honest move.
5. **Would a commercial data consumer actually pay the announced per-call rate?**
   - Decides: Shows whether the tier is a revenue line or merely a wall against outsiders.
   - Do not ship if: If no serious buyer would pay it, the change is exclusion dressed up as pricing.

---
*Method: Murmur adversarial-critic mode. Personas are invented, sentiment is lexical, the projection band is slope sensitivity. See METHODOLOGY.md. Every post id above resolves in this world's database; every number was verified against the run.*