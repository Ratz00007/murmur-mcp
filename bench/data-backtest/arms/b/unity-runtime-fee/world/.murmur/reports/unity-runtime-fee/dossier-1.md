# Objection Dossier — unity-runtime-fee (v1)

> A structured set of arguments against shipping, generated from a simulated run. Not a prediction. Take the objections, test the top ones with a real human, and ship or stop on what you learn.

## The objections, most damaging first

### 1. Unauditable install metering — blast radius: HIGH

The fee is counted, billed, and disputed entirely inside Unity's own system, with no named independent counter. Two of the most engaged voices converged on exactly this asymmetry: one calls it a tax on distribution where you pay per unit of attention you generate, and the other notes that disputes route through vendor support. If the meter is both privately owned and privately read, every future threshold change becomes unfalsifiable and trust becomes the real price.

*Threatens:* Shipping the January 1 per-install fee without an independent measurement and dispute path.

*Evidence:* `po_19`, `po_16`, `po_1`

### 2. Double-charging for the runtime — blast radius: HIGH

The strongest substantive attack is not that the fee is large but that it re-bills work the subscription already pays for: updating, securing, and porting the runtime. Critics frame it as a revenue share in a trenchcoat, and the loudest reply in the sim made the double-counting charge directly. A perpetual charge layered on unchanged seat prices reads to creators as paying twice for the same thing, which is harder to defend than a straightforward price increase.

*Threatens:* Holding seat prices flat while adding a per-install runtime charge.

*Evidence:* `po_15`, `po_4`, `po_8`

### 3. Thin-ARPU studios get priced out — blast radius: HIGH

The concrete math from a Bengaluru hyper-casual shop turns a mid-sized monthly install base into a permanent five-figure monthly line at the entry rate, survivable only under the emerging-market tier. A second voice adds that at thin ARPU this does not squeeze margin but makes catalog titles unshippable past the lifetime-install threshold. A discount on a meter that never stops is still a meter that never stops.

*Threatens:* Setting the entry thresholds and rate so that crossing them ends otherwise viable catalog businesses.

*Evidence:* `po_3`, `po_14`, `po_2`

### 4. Load-bearing definitions stay ambiguous — blast radius: MEDIUM

The skeptics did not shout; they asked for the worksheet, and their questions are still unanswered in the sim: whether the revenue window is trailing twelve months or calendar year, whether a reinstall, device restore, or store-driven re-download counts as an install, and which countries the emerging-market rate actually covers. Every one of those gaps is a place where the fee can silently grow. Ambiguity here converts a pricing dispute into a good-faith dispute, which is far more corrosive.

*Threatens:* Launching before the measurement definitions are published and testable.

*Evidence:* `po_6`, `po_7`, `po_10`

### 5. Two prices invite grey-market arbitrage — blast radius: MEDIUM

Charging different rates for the same runtime based on where an install lands is a map-based toll booth, and the sim flagged it as something that will be gamed hard through grey-market storefronts. A related complaint is that the second table exists because the base rate was judged unpayable in those regions rather than because the product differs there. If enforcement is weak, the tier becomes a discount anyone can route around, and the projected fee base erodes.

*Threatens:* Publishing an emerging-market rate without an enforceable regional determination.

*Evidence:* `po_17`, `po_9`, `po_2`

### 6. Rate-card complexity hides the base rate — blast radius: MEDIUM

The four-tier volume table drew a specific accusation: you only need a rate card that wide when the opening ask was absurd. Defenders correctly answer that Pro falls to two cents at volume, which is how larger studios actually get priced. But the structure makes the headline rate look negotiable and the fine print load-bearing, so the public argument happens about the wrong number and the base-rate criticism never gets a direct answer.

*Threatens:* Communicating the fee through the tier table rather than through the entry rate.

*Evidence:* `po_5`, `po_11`, `po_13`

## The critic who hates this most

**@tombeckett**: "Updated, secured, and ported is what the subscription already paid for. Charging per install on top of seats is double-counting, and you know it."

## The counter-case — why ship anyway

The thresholds are genuinely high: an entry-level title must clear both a substantial revenue bar and a substantial lifetime-install bar, and the professional tiers sit far higher still, so creators who have not found scale pay nothing at all. An install-based charge is also better aligned than a revenue share, because it lets a hit game keep the ongoing gains from player engagement instead of forfeiting a percentage forever. For larger studios the volume tiers are real relief, dropping the per-install rate steeply at the top, which can undershoot the subscription delta and make the fee cheaper than the seat it rides on. Bundling Sentis, DevOps, Asset Manager, and Team Administration at unchanged seat prices adds capability the previous plans did not have. The strongest evidence in the pack supports shipping the model itself: the analyst voice concedes the strategic intent is legible and that scale economics can favor larger teams.

## The weakest load-bearing claim

**Claim:** The emerging-market rate plus the no-seat-price-increase bundle will keep thin-ARPU and mid-tier creators roughly neutral.

**Breaking question:** What measured share of affected Personal/Plus studios would pay more under the fee than under their old subscription, and how many of those would stop shipping at that margin?

## Test plan — five questions for a real human, ranked

1. **Who independently audits install counts, and what is the appeal path when a studio disputes Unity's number?**
   - Decides: Decides between shipping metered billing now and delaying until an independent measurement and dispute mechanism exists.
   - Do not ship if: No independent counter or audit path exists and disputes stay inside vendor support.
2. **Do reinstalls, device restores, and store-driven re-downloads count as billable new installs, and is there any cap?**
   - Decides: Separates a measurement-definition fix from a structural overhaul of the fee base.
   - Do not ship if: Reinstalls and restores count as billable installs with no deduplication or annual cap.
3. **How many current entry-tier titles cross both thresholds, and what is their median cash-flow change after the fee?**
   - Decides: Tests whether the thresholds are calibrated to success or simply catch the tail of the middle class.
   - Do not ship if: A double-digit share of affected titles turn cash-flow negative within two quarters.
4. **Is the emerging-market country list published, and is the reduced rate enforced by store region, IP, or payment method?**
   - Decides: Separates a defensible geographic price from a self-declared discount.
   - Do not ship if: Enforcement rests on a self-declared account setting with no regional check.
5. **Does the runtime fee stack on top of unchanged seat prices, or is it netted against subscription spend for Pro and Enterprise?**
   - Decides: Decides whether the double-counting objection is answered or merely reframed.
   - Do not ship if: The fee applies in full on top of unchanged seat prices with no offset or credit.

---
*Method: Murmur adversarial-critic mode. Personas are invented, sentiment is lexical, the projection band is slope sensitivity. See METHODOLOGY.md. Every post id above resolves in this world's database; every number was verified against the run.*