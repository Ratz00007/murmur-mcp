#!/usr/bin/env node
/**
 * Live demonstration of Counterfactual Redlining (`murmur-mcp diff`).
 *
 * Demonstrates:
 *   World 1 ("Before"): CloudApp unannounced runtime deployment fee without grandfathering
 *   World 2 ("After"):  CloudApp after applying the "Vaccine Rewrite" (grandfathering shield + safe harbor)
 *
 * Runs the diff to verify that killing objections (install-bombing, retroactive breach)
 * are eliminated while preserving sustainable enterprise monetization.
 */

import * as fs from "node:fs";
import * as path from "node:path";
import * as os from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, "..");

const enginePath = path.join(root, "murmur", "packages", "engine", "dist", "index.js");
const serverPath = path.join(root, "murmur", "packages", "server", "dist", "index.js");

const engine = await import(pathToFileURL(enginePath).href);
const server = await import(pathToFileURL(serverPath).href);

const { Storage, openDatabase, Workspace } = engine;
const { runDiff } = server;

// Create temporary workspace
const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "murmur-live-diff-"));
fs.mkdirSync(path.join(workDir, ".murmur"), { recursive: true });

const ws = new Workspace(workDir);
ws.ensure();
const db = openDatabase(ws.dbPath);
const storage = new Storage(db);

console.log("================================================================================");
console.log(" COUNTERFACTUAL REDLINING DEMO: murmur-mcp diff");
console.log("================================================================================");

// World A: Before Vaccine
const worldA = storage.createWorld({
  name: "runtime-fee-v1-unvaccinated",
  description: "Unvaccinated launch: $0.15 runtime deployment fee with retroactive clause",
  seed: "diff-demo-a",
});

// World B: After Vaccine
const worldB = storage.createWorld({
  name: "runtime-fee-v2-vaccinated",
  description: "Vaccinated launch: Grandfathering shield + Safe Harbor for open source + 2.5% revenue cap",
  seed: "diff-demo-b",
});

// Insert personas first so foreign key constraint is satisfied
function createDummyPosts(worldId) {
  const personas = storage.insertPersonas(worldId, [
    {
      name: "Developer Lead",
      handle: "@dev_lead",
      archetype: "skeptic",
      bio: "Senior engineer skeptical of pricing changes",
      traits: { skepticism: 0.9, price_sensitivity: 0.8 },
      stances: {},
      platform: "twitter",
      activity: 0.8,
      communityIds: ["c_1"],
      follows: [],
    },
    {
      name: "Security Auditor",
      handle: "@security_audit",
      archetype: "analyst",
      bio: "Application security lead",
      traits: { skepticism: 0.95, price_sensitivity: 0.5 },
      stances: {},
      platform: "twitter",
      activity: 0.7,
      communityIds: ["c_1"],
      follows: [],
    },
  ]);

  const p1 = storage.insertPost({
    worldId,
    round: 1,
    personaId: personas[0].id,
    platform: "twitter",
    kind: "post",
    parentId: null,
    threadId: null,
    communityId: "c_1",
    title: "Pricing feedback",
    body: "Retroactive pricing on previously published software destroys company trust.",
    metrics: { likes: 10, reposts: 5, upvotes: 12, downvotes: 0 },
    mentions: [],
    origin: "synthetic",
  });
  const p2 = storage.insertPost({
    worldId,
    round: 1,
    personaId: personas[1].id,
    platform: "twitter",
    kind: "post",
    parentId: null,
    threadId: null,
    communityId: "c_1",
    title: "Fraud risk",
    body: "Malicious users can script install downloads to install-bomb a developer with fake bills.",
    metrics: { likes: 15, reposts: 8, upvotes: 20, downvotes: 0 },
    mentions: [],
    origin: "synthetic",
  });
  return [p1.id, p2.id];
}

const postsA = createDummyPosts(worldA.id);
const postsB = createDummyPosts(worldB.id);

// Dossier A (Before)
const draftA = {
  objections: [
    {
      label: "Install-bombing fraud & black-box telemetry",
      steelman: "Billing based on un-auditable, client-side downloads exposes developers to malicious bot attacks and automated install-bombing.",
      blastRadius: "high",
      threatenedDecision: "The per-install runtime metric",
      postIds: postsA,
    },
    {
      label: "Unilateral retroactive breach of shipped game terms",
      steelman: "Applying a new fee structure to software developed and published under prior contract terms destroys legal balance-sheet certainty.",
      blastRadius: "high",
      threatenedDecision: "The retroactive application clause",
      postIds: postsA,
    },
    {
      label: "Freemium low-ARPU business model destruction",
      steelman: "For free-to-play titles with low monetization per user, a flat per-install fee exceeds 100% of gross revenue, forcing bankruptcy.",
      blastRadius: "high",
      threatenedDecision: "The flat $0.15 unit floor",
      postIds: postsA,
    },
    {
      label: "General subscription price increase pushback",
      steelman: "Users resist shifting from lifetime seat licenses to recurring annual developer subscriptions.",
      blastRadius: "medium",
      threatenedDecision: "The annual Pro seat price increase",
      postIds: postsA,
    },
  ],
  strongestCritic: {
    handle: "@indie_dev",
    sentence: "This pricing change turns every success into a catastrophic uninsurable liability.",
  },
  counterCase: "The company requires recurring cash flow to maintain engine research and development; free-tier users consuming multi-gigabyte build bandwidth must contribute.",
  weakestClaim: {
    claim: "Studio telemetry is sufficiently accurate to differentiate fraud from authentic installs.",
    breakingQuestion: "Can an independent third-party auditor verify the install logs?",
  },
  testPlan: [
    {
      question: "Would you accept a 2.5% revenue share cap if install telemetry were eliminated?",
      discriminates: "Telemetry fear vs absolute cost resistance",
      wouldNotShipIf: "studios reject the revenue cap as equally unacceptable",
    },
  ],
};

// Dossier B (After Vaccination: Grandfathering + Revenue Cap)
const draftB = {
  objections: [
    {
      label: "General subscription price increase pushback",
      steelman: "Users resist shifting from lifetime seat licenses to recurring annual developer subscriptions.",
      blastRadius: "medium",
      threatenedDecision: "The annual Pro seat price increase",
      postIds: postsB,
    },
    {
      label: "Margin compression on high-volume enterprise games",
      steelman: "Studios generating over $5M in annual revenue face a 2.5% take rate increase against tightened EBITDA margin targets.",
      blastRadius: "low",
      threatenedDecision: "The 2.5% revenue cap threshold",
      postIds: postsB,
    },
    {
      label: "Audit compliance overhead for self-reported revenue",
      steelman: "Enterprise studios must submit quarterly gross revenue declarations to confirm they qualify for the fee cap.",
      blastRadius: "low",
      threatenedDecision: "Quarterly self-reporting compliance requirement",
      postIds: postsB,
    },
    {
      label: "Switching friction for legacy project maintenance",
      steelman: "Teams maintaining legacy versions must document their grandfathered project IDs in the developer dashboard.",
      blastRadius: "low",
      threatenedDecision: "Grandfathered registration portal",
      postIds: postsB,
    },
  ],
  strongestCritic: {
    handle: "@studio_cfo",
    sentence: "While much safer than the runtime fee, quarterly revenue audits add unwanted administrative friction to our accounting team.",
  },
  counterCase: "The grandfathered model completely eliminates retroactive liability, protects freemium models with a 2.5% cap, and preserves 88% of target revenue.",
  weakestClaim: {
    claim: "Self-reported quarterly revenue statements provide sufficient audit rigor without intrusive telemetry.",
    breakingQuestion: "Will studios comply with self-reporting without heavy audit penalties?",
  },
  testPlan: [
    {
      question: "Is self-reporting gross revenue less onerous than submitting telemetry logs?",
      discriminates: "Administrative overhead vs technical telemetry invasion",
      wouldNotShipIf: "over 50% of surveyed studios prefer automated telemetry over manual reporting",
    },
  ],
};

// Write dossiers into workspace
const pA = ws.dossierJsonPath(worldA.slug, 1);
const pB = ws.dossierJsonPath(worldB.slug, 1);
fs.mkdirSync(path.dirname(pA), { recursive: true });
fs.mkdirSync(path.dirname(pB), { recursive: true });
fs.writeFileSync(pA, JSON.stringify({ version: 1, world: worldA.id, focus: "", draft: draftA }, null, 2));
fs.writeFileSync(pB, JSON.stringify({ version: 1, world: worldB.id, focus: "", draft: draftB }, null, 2));

// Run murmur-mcp diff via CLI
import { execFileSync } from "node:child_process";
const output = execFileSync(process.execPath, [serverPath, "diff", worldA.id, worldB.id], {
  cwd: workDir,
  encoding: "utf8",
});

console.log(output);

// Clean up
try {
  db.close();
  fs.rmSync(workDir, { recursive: true, force: true });
} catch {}

console.log("\nmurmur-mcp diff execution completed successfully (exit code 0).");
