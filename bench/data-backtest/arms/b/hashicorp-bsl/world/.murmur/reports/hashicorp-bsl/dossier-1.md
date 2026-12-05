# Objection Dossier — hashicorp-bsl (v1)

> A structured set of arguments against shipping, generated from a simulated run. Not a prediction. Take the objections, test the top ones with a real human, and ship or stop on what you learn.

## The objections, most damaging first

### 1. Community turns into organized opposition — blast radius: HIGH

HashiCorp reads as a trust violation, and the room is already splitting: the run ends with 1 supporter versus 3 opponents around HashiCorp and 4 undecided (population 8), while opponents produced 13 posts and all 4 net positive engagements against the lone supporter's -1. @grace_muller frames it as enclosing the commons (po_2) and @danawhits as relicensing fixes and patches so no competitor can ship them (po_6). @grace_muller's follow-up became the top post with 2 engagements by asking why the competitor-exclusion sentence exists at all (po_15). If the four undecided read the change this way, the launch converts a neutral user base into an opposition camp that treats HashiCorp as fair game for a fork.

*Threatens:* Proceeding with the BSL switch on the announced schedule without first repairing the trust narrative.

*Evidence:* `po_2`, `po_6`, `po_15`

### 2. Fork-or-pay ultimatum — blast radius: HIGH

The operative clause forces users into a binary. @nadia_karim warns it shifts fork risk, competitive-resale rights, and vendor leverage (po_5); @danawhits answers that competitors losing fixes and patches is the feature, not a bug (po_7); and @grace_muller tells newcomers to assume they will either pay for support or maintain a fork (po_14). Existing releases are unaffected but future fixes are gated, so teams that cannot pay must invest in forking the last MPL release. A credible fork backed by a cloud provider would gut the very revenue the license is meant to protect.

*Threatens:* Launching without a migration, grandfathering, or fork-response plan.

*Evidence:* `po_5`, `po_7`, `po_14`

### 3. Grant text stays vague — blast radius: MEDIUM

The announcement leans on additional usage grants, but the population keeps asking for the actual scope. @evasquez_asks opened round 1 demanding receipts (po_1) and closed round 3 with a confirmed-versus-vague breakdown that names grant scope, conversion date, and enforcement as unresolved (po_18); @sam_newtoinfra asked the thread to drop the grant text or LICENSE diff (po_20). Even the measured @nadia_karim tells readers to read the additional usage grants before amplifying the panic (po_5). If the grant text is narrower than the reassuring summary, the vagueness itself becomes the headline and the launch looks like an openwashing exercise.

*Threatens:* Publishing the change before the grant text and conversion mechanics are pinned down.

*Evidence:* `po_1`, `po_18`, `po_20`

### 4. Narrative collapses to open-is-gone — blast radius: MEDIUM

The message is being reduced to a slogan faster than the nuance can travel. @grace_muller's reddit post 'quietly removed the open' (po_3) and @danawhits' 'did not evolve anything' (po_6) both scored the highest post-level sentiment in the pack (0.58) and both sit among the top posts, while @grace_muller's 'not open source' post (po_2) holds 1 engagement. @evasquez_asks tried to push back that quietly removing the open oversells it (po_12), but the corrective never matched the attack. If press and community settle on the slogan, HashiCorp owns a reputational loss that no FAQ fixes.

*Threatens:* Approving the announcement and Q&A language exactly as written.

*Evidence:* `po_3`, `po_6`, `po_12`

### 5. Cloud vendors can retaliate — blast radius: MEDIUM

HashiCorp's model depends on close cloud-provider partnerships, and the clause aimed at competitive offerings puts those relationships at risk. @nadia_karim notes the change shifts vendor leverage (po_5) and that MPL left HashiCorp no leverage against a reseller undercutting them (po_22); @mchen_infra's defense is explicitly about a cloud vendor repackaging the project and undercutting HashiCorp (po_10). If a major provider responds by promoting a fork or its own alternative, HashiCorp trades a licensing problem for a distribution problem.

*Threatens:* Finalizing the competitive-offering clause without partner and carrier commitments.

*Evidence:* `po_5`, `po_10`, `po_22`

## The critic who hates this most

**@grace_muller**: "They moved that risk onto everyone who depended on their community releases, then asked us to call it continuity."

## The counter-case — why ship anyway

The case for shipping is stronger than the outrage suggests. HashiCorp keeps publishing source and patches to GitHub, APIs, SDKs, and almost all libraries stay MPL 2.0, and BSL 1.1 still permits copying, modification, redistribution, and non-commercial use; the change removes only the right to sell a competing managed service built on HashiCorp's work without contributing back (po_5, po_22). As @mchen_infra argues, a vendor that can be undercut by a reseller repackaging its project was never going to monetize it anyway, and revenue is what keeps fixes and security patches flowing (po_10, po_16). @nadia_karim's measured read is that the license will not break anyone's pipeline next week; it moves fork risk and vendor leverage, which is the negotiation HashiCorp needed (po_5, po_22). Forks remain legally possible, enterprise and cloud-managed customers are unchanged, and the alternative, slow starvation of the open source project, was already underway.

## The weakest load-bearing claim

**Claim:** That the additional usage grants keep ordinary commercial and internal use safely inside the license while excluding only true competitors.

**Breaking question:** Which exact grant sentence and conversion date prove an ordinary enterprise customer keeps receiving security patches without renegotiating?

## Test plan — five questions for a real human, ranked

1. **What exact additional usage grant language ships, and on what conversion date do existing enterprise and cloud-managed customers keep getting fixes under their current contracts?**
   - Decides: Decides whether the vague-grants objection or the counter-case (rights barely change) describes reality.
   - Do not ship if: The grant text is narrower than the announcement summary or customers must renegotiate to keep patches.
2. **Is a credible fork of the last MPL releases already being organized, and would a major cloud provider back it?**
   - Decides: Decides whether the fork-or-pay objection is a papercut or an existential branch.
   - Do not ship if: A named provider commits to shipping or backing a fork within two quarters.
3. **Does the competitive-offering restriction cover the reseller behavior HashiCorp actually wants to stop, and is enforcement legally reviewed and funded?**
   - Decides: Decides whether BSL buys real protection or only community cost.
   - Do not ship if: The scope is unenforceable against large resellers or requires litigation HashiCorp will not fund.
4. **Will the technology partners and cloud providers HashiCorp relies on publicly reaffirm integrations, or stay silent?**
   - Decides: Decides whether the vendor-retaliation objection fires.
   - Do not ship if: Key partners decline to reaffirm and begin hedging toward alternatives.
5. **Do contributors and downstream projects accept the new license for future work, or freeze at the last MPL tag?**
   - Decides: Decides whether community opposition hardens into a contributor freeze.
   - Do not ship if: Maintainers of major downstream projects announce they will not take post-change contributions.

---
*Method: Murmur adversarial-critic mode. Personas are invented, sentiment is lexical, the projection band is slope sensitivity. See METHODOLOGY.md. Every post id above resolves in this world's database; every number was verified against the run.*