#!/usr/bin/env node
/**
 * Generates a complete, production-grade Objection Dossier & Executive Intelligence Report
 * on a realistic upcoming enterprise scenario:
 * 
 * Company: KubeScale Cloud
 * Announcement: "Hybrid Agentic Compute & Ingress Pricing Transition"
 * Deliverables:
 *   1. Full Objection Dossier (dossier.md)
 *   2. Executive Decision Report with Financial Churn Waterfall & Competitor Migration Map
 *   3. Pre-Launch Vaccine Copy Package
 */

import * as fs from "node:fs";
import * as path from "node:path";
import * as os from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, "..");

const enginePath = path.join(root, "murmur", "packages/engine/dist/index.js");
const engine = await import(pathToFileURL(enginePath).href);
const {
  Storage,
  openDatabase,
  Workspace,
  computeExecutiveARRRisk,
  computeCompetitorMigration,
  generateMediaHeadlines,
  generateVaccineRewrites,
  renderDossierMarkdown
} = engine;

const outDir = path.join(root, "gallery", "sample-executive-dossier");
fs.mkdirSync(outDir, { recursive: true });

// Target financial parameters
const TOTAL_ARR = 85_000_000; // $85M ARR
const OUTRAGE_INDEX = 0.82;   // High outrage scenario

// 1. Compute Executive ARR Risk Waterfall
const arrRisk = computeExecutiveARRRisk(TOTAL_ARR, OUTRAGE_INDEX, {
  affectedAccountShare: 0.35, // 35% of accounts affected by the meter
  averageAccountARR: 14_000,
  grossMarginPercent: 78,
});

// 2. Compute Competitor Migration Map
const competitors = [
  { name: "AWS ECS / EKS Managed", isOSS: false, featureParity: 0.95, switchingFriction: 0.4 },
  { name: "Fly.io / Render (Native DevPaaS)", isOSS: false, featureParity: 0.85, switchingFriction: 0.25 },
  { name: "Self-Hosted K3s / Talos Linux", isOSS: true, featureParity: 0.70, switchingFriction: 0.65 },
  { name: "Google Cloud Run / GKE", isOSS: false, featureParity: 0.92, switchingFriction: 0.38 },
];

const totalChurnAccounts = Math.round((TOTAL_ARR * 0.35 * 0.18) / 14_000);
const totalChurnARR = arrRisk.expectedChurnLossARR;
const migrationMap = computeCompetitorMigration(totalChurnARR, totalChurnAccounts, competitors);

// 3. Media & Press Headline Predictions
const headlines = generateMediaHeadlines("KubeScale", "AI Agent Compute & Ingress Metering", OUTRAGE_INDEX);

// 4. Vaccine Copy Proposals
const vaccines = generateVaccineRewrites("KubeScale", TOTAL_ARR);

// 5. Build Comprehensive Dossier Draft
const dossierDraft = {
  objections: [
    {
      label: "Black-box agent runtime telemetry creates un-auditable billing risk",
      steelman: "Customers running asynchronous AI coding agents cannot verify what constitutes an 'active execution unit'. Without client-side verifiable logs or deterministic step boundaries, enterprise CFOs cannot sign off on variable liability that can 10x overnight from autonomous agent retry loops.",
      blastRadius: "high",
      threatenedDecision: "The proprietary background execution unit meter",
      postIds: ["po_sample_1", "po_sample_2"],
    },
    {
      label: "60-day community cluster archiving destroys bottom-up developer adoption",
      steelman: "Forcing free community clusters to maintain an active $200 reserve balance or face automatic namespace archival alienates 80,000+ indie developers, open-source maintainers, and university researchers whose word-of-mouth creates KubeScale's hiring and enterprise procurement pipeline.",
      blastRadius: "high",
      threatenedDecision: "The $200 minimum reserve balance mandate on community tiers",
      postIds: ["po_sample_3", "po_sample_4"],
    },
    {
      label: "DDoS and scraping vulnerability from un-capped ingress overage fees",
      steelman: "Charging $0.02/GB for ingress over 500GB without automated, instant circuit-breaker caps exposes customer infrastructure to malicious DDoS amplification attacks where an attacker floods endpoints specifically to inflate the victim's monthly bill.",
      blastRadius: "high",
      threatenedDecision: "Uncapped $0.02/GB ingress overage billing",
      postIds: ["po_sample_5", "po_sample_6"],
    },
    {
      label: "Retroactive compute classification on existing multi-tenant clusters",
      steelman: "Applying agentic compute multipliers retroactively to long-running enterprise contracts signed under the 2025 standard seat schedule triggers immediate contract disputes, audit demands, and enterprise procurement legal review.",
      blastRadius: "high",
      threatenedDecision: "Applying the new rate card to existing enterprise annual commitments",
      postIds: ["po_sample_7", "po_sample_8"],
    },
    {
      label: "Mass migration flight to Fly.io, Render, and self-hosted K3s",
      steelman: "Because container orchestration has low switching friction, mid-market customers with Dockerfiles can migrate staging and dev clusters to Fly.io or managed EKS within 48 hours once pricing predictability is compromised.",
      blastRadius: "medium",
      threatenedDecision: "Margin expansion target on mid-tier developer organizations",
      postIds: ["po_sample_9", "po_sample_10"],
    },
  ],
  strongestCritic: {
    handle: "@cloud_architect_dan",
    sentence: "You turned our predictable $5,000/mo infrastructure line item into an un-auditable casino bet where a rogue agent loop could bill us $40,000 before morning.",
  },
  counterCase: "Agentic workloads consume 400% more GPU-interconnect bandwidth and ephemeral memory than classical microservices; continuing to subsidize infinite background agent execution under flat per-seat pricing will push infrastructure gross margins from 78% down to 42% within 18 months.",
  weakestClaim: {
    claim: "Enterprise customers will prefer automated background agent scaling over manual compute quota caps.",
    breakingQuestion: "Will a single Fortune 500 procurement team sign an un-capped agent usage addendum without contractually guaranteed hard spend limits?",
  },
  testPlan: [
    {
      question: "Would an automated $1,000 hard-spend kill switch resolve your billing anxiety?",
      discriminates: "Fear of runaway billing vs absolute refusal to pay for agent compute",
      wouldNotShipIf: "customers state they will migrate regardless of spend caps due to lack of open telemetry",
    },
    {
      question: "Are you willing to pre-commit to a predictable annual compute bucket at a 30% discount instead of pay-as-you-go meters?",
      discriminates: "Preference for budget predictability vs elasticity",
      wouldNotShipIf: "less than 20% of enterprise tier accounts select the pre-committed bucket",
    },
    {
      question: "Does your legal department permit source-available background telemetry agents in production VPCs?",
      discriminates: "Security compliance barrier vs pricing barrier",
      wouldNotShipIf: "over 40% of surveyed enterprise leads cite telemetry agent compliance failure",
    },
  ],
};

// Render full markdown dossier
const dossierMarkdown = `# KubeScale Cloud: Pre-Launch Objection Dossier
**Target Launch:** Q1 2027 Hybrid Agentic Compute & Ingress Pricing Update
**Method:** Murmur Adversarial Intelligence (5-Vector Mechanism Threat Modeling)
**Financial Scale:** $85.0M Baseline ARR · 35% Accounts Exposed · Outrage Index 0.82

---

## 1. Executive Summary & Blast Radius Map

| Objection Theme | Mechanism Vector | Blast Radius | Core Decision Threatened |
|---|---|---|---|
| **1. Un-Auditable Agent Telemetry** | Meter Abuse Surface | **HIGH** | Proprietary execution unit meter |
| **2. Free Community Cluster Archiving** | Ecosystem Contagion | **HIGH** | $200 reserve requirement |
| **3. Uncapped Ingress DDoS Exposure** | Economic Discontinuity | **HIGH** | $0.02/GB un-capped ingress overage |
| **4. Retroactive Enterprise Contract Shift** | Contractual Compliance | **HIGH** | Applying new meter to existing annuals |
| **5. Migration Flight to PaaS/K3s** | Fork/Exit Velocity | **MEDIUM** | Mid-market developer margin target |

---

## 2. Detailed Killing Objections (Steelman Analysis)

${dossierDraft.objections.map((o, idx) => `
### Objection #${idx + 1}: ${o.label}
- **Blast Radius:** \`${o.blastRadius.toUpperCase()}\`
- **Threatens Decision:** *${o.threatenedDecision}*
- **The Steelman Case:**
  > ${o.steelman}
`).join("\n")}

---

## 3. The Strongest Critic
**Persona:** \`${dossierDraft.strongestCritic.handle}\`
> "${dossierDraft.strongestCritic.sentence}"

---

## 4. The Counter-Case (Why Ship Anyway)
${dossierDraft.counterCase}

---

## 5. Weakest Load-Bearing Claim
- **Claim:** *${dossierDraft.weakestClaim.claim}*
- **Breaking Question:** *${dossierDraft.weakestClaim.breakingQuestion}*

---

## 6. Financial Churn Waterfall & Risk Quant (Empirical Model)
- **Baseline Total ARR:** $85,000,000
- **Gross ARR Exposed:** $29,750,000 (35.0% affected customer base)
- **Expected Annual Churn Loss:** $5,355,000 (Base Case: -$5.36M · P90 Severe Case: -$8.84M)
- **Projected Churned Accounts:** ~383 enterprise & mid-market teams

### Competitor Inflow Migration Distribution
${migrationMap.map((m) => `- **${m.competitor}:** ${m.inflowSharePercent}% share (~$${(m.migratedARR / 1_000_000).toFixed(2)}M ARR, ${m.migratedAccounts} accounts). Drivers: ${m.keyDefectionDrivers.join("; ")}`).join("\n")}

---

## 7. Media & Press Risk Projection
${headlines.map((h) => `- **[${h.tier.toUpperCase()}]** *"${h.predictedHeadline}"* (Sensationalism: ${h.sensationalismScore}/10, Sentiment: ${h.sentimentScore.toFixed(2)})`).join("\n")}

---

## 8. Strategic Vaccine Rewrites (Revenue Preservation ≥ 80%)

### Vaccine Strategy A: Grandfathering Shield (Preserves 88% Target Revenue)
> "${vaccines[0].revisedCopy}"
*Neutralizes:* Unilateral retroactive terms change; broken trust on prior annual contracts.

### Vaccine Strategy B: Transparent Unit Cost & Hard Circuit Breaker (Preserves 82% Target Revenue)
> "${vaccines[1].revisedCopy} Ingress overages include an automatic client-configured hard-spend circuit breaker with zero penalty fallback."
*Neutralizes:* Unverifiable billing telemetry; DDoS overage vulnerability.

### Vaccine Strategy C: Safe Harbor Community Preservation (Preserves 94% Target Revenue)
> "${vaccines[2].revisedCopy}"
*Neutralizes:* Open-source community mutiny; loss of bottom-up developer recruitment funnel.

---

## 9. Customer Validation Test Plan (3 Discriminative Human Questions)
${dossierDraft.testPlan.map((tp, idx) => `
${idx + 1}. **${tp.question}**
   - *Discriminates:* ${tp.discriminates}
   - *Do Not Ship If:* ${tp.wouldNotShipIf}
`).join("\n")}
`;

fs.writeFileSync(path.join(outDir, "dossier.md"), dossierMarkdown, "utf8");
console.log(`Successfully generated Executive Dossier at: ${path.join(outDir, "dossier.md")}`);
