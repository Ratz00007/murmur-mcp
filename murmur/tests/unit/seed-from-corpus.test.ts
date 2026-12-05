import { describe, expect, it } from "vitest";
import {
  CANONICAL_HISTORICAL_CASES,
  cosineSim,
  dedupeByCosine,
  seedPersonasFromCorpus,
  stripTemplatePrefix,
  TEMPLATE_PREFIXES,
  UNITY_2023_CASE,
} from "@murmur/engine";

const CASES = [...CANONICAL_HISTORICAL_CASES];

function focalStance(persona: {
  stances: [string, number][];
}): number {
  return persona.stances[0][1];
}

function undecidedFraction(personas: { stances: [string, number][] }[]): number {
  if (personas.length === 0) return 0;
  const undecided = personas.filter((p) => Math.abs(focalStance(p)) < 0.2);
  return undecided.length / personas.length;
}

describe("seedPersonasFromCorpus", () => {
  it("produces personas from the real corpus fixtures", () => {
    const out = seedPersonasFromCorpus(CASES, { seed: 42, count: 20 });
    expect(out.personas.length).toBeGreaterThan(0);
    expect(out.personas.length).toBe(20);
    for (const p of out.personas) {
      expect(p.name).toBeTruthy();
      expect(p.handle).toBeTruthy();
      expect(p.archetype).toBeTruthy();
      expect(p.bio).toBeTruthy();
      expect(p.traits.openness).toBeGreaterThanOrEqual(0);
      expect(p.traits.openness).toBeLessThanOrEqual(1);
      expect(Array.isArray(p.stances)).toBe(true);
      expect(p.stances.length).toBeGreaterThan(0);
      for (const [entity, value] of p.stances) {
        expect(entity).toBeTruthy();
        expect(value).toBeGreaterThanOrEqual(-1);
        expect(value).toBeLessThanOrEqual(1);
      }
      expect(["twitter", "reddit", "both"]).toContain(p.platform);
      expect(p.activity).toBeGreaterThanOrEqual(0.05);
      expect(p.activity).toBeLessThanOrEqual(1);
    }
    const handles = out.personas.map((p) => p.handle);
    expect(new Set(handles).size).toBe(handles.length);
  });

  it("keeps the undecided fraction within [0.15, 0.30]", () => {
    for (const seed of [1, 7, 42, 123, 2024]) {
      const out = seedPersonasFromCorpus(CASES, { seed, count: 20 });
      const frac = undecidedFraction(out.personas);
      expect(frac, `seed ${seed}`).toBeGreaterThanOrEqual(0.15);
      expect(frac, `seed ${seed}`).toBeLessThanOrEqual(0.3);
    }
    const defaulted = seedPersonasFromCorpus(CASES, { seed: 42 });
    expect(undecidedFraction(defaulted.personas)).toBeGreaterThanOrEqual(0.15);
    expect(undecidedFraction(defaulted.personas)).toBeLessThanOrEqual(0.3);
  });

  it("is deterministic for a fixed seed", () => {
    const a = seedPersonasFromCorpus(CASES, { seed: 99, count: 16 });
    const b = seedPersonasFromCorpus(CASES, { seed: 99, count: 16 });
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    const c = seedPersonasFromCorpus(CASES, { seed: 100, count: 16 });
    expect(JSON.stringify(c)).not.toBe(JSON.stringify(a));
  });

  it("derives strongly negative focal stances from severe objections", () => {
    const out = seedPersonasFromCorpus([UNITY_2023_CASE], {
      seed: 42,
      count: 12,
    });
    expect(out.personas.length).toBeGreaterThan(0);
    const strong = out.personas.filter((p) => focalStance(p) < -0.6);
    expect(strong.length).toBeGreaterThan(0);
    expect(undecidedFraction(out.personas)).toBeGreaterThanOrEqual(0.15);
    expect(undecidedFraction(out.personas)).toBeLessThanOrEqual(0.3);
  });

  it("emits no two personas with claim cosine > 0.85", () => {
    const out = seedPersonasFromCorpus(CASES, { seed: 42, count: 24 });
    let max = 0;
    for (let i = 0; i < out.personas.length; i++) {
      for (let j = i + 1; j < out.personas.length; j++) {
        const sim = cosineSim(out.personas[i].bio, out.personas[j].bio);
        if (sim > max) max = sim;
      }
    }
    expect(max).toBeLessThan(0.85);
  });

  it("bans template prefixes from bios", () => {
    const out = seedPersonasFromCorpus(CASES, { seed: 42, count: 24 });
    for (const p of out.personas) {
      const bio = p.bio.toLowerCase();
      for (const prefix of TEMPLATE_PREFIXES) {
        expect(bio.startsWith(prefix.toLowerCase())).toBe(false);
      }
    }
  });
});

describe("TEMPLATE_PREFIXES / stripTemplatePrefix", () => {
  it("exports the banned prefix list", () => {
    expect([...TEMPLATE_PREFIXES]).toEqual([
      "Ok hear me out",
      "Unpopular opinion",
      "Hot take",
      "PSA:",
    ]);
  });

  it("strips each banned prefix case-insensitively", () => {
    expect(stripTemplatePrefix("Ok hear me out — Docker is fine")).toBe(
      "Docker is fine",
    );
    expect(stripTemplatePrefix("Unpopular opinion: the fee is good")).toBe(
      "the fee is good",
    );
    expect(stripTemplatePrefix("hot take - Unity handled this well")).toBe(
      "Unity handled this well",
    );
    expect(stripTemplatePrefix("PSA: upgrade your builds")).toBe(
      "upgrade your builds",
    );
    expect(stripTemplatePrefix("PSA: PSA: repeated banner")).toBe(
      "repeated banner",
    );
  });

  it("leaves ordinary text unchanged and is idempotent", () => {
    expect(stripTemplatePrefix("Namespace deletion breaks CI pipelines.")).toBe(
      "Namespace deletion breaks CI pipelines.",
    );
    const once = stripTemplatePrefix("Hot take: fees fund the engine");
    expect(stripTemplatePrefix(once)).toBe(once);
  });
});

describe("cosineSim / dedupeByCosine", () => {
  it("scores identical text at 1 and disjoint text at 0", () => {
    expect(cosineSim("install bombing attacks", "install bombing attacks")).toBeCloseTo(1, 5);
    expect(cosineSim("quantum gardening tulips", "marine diesel pistons")).toBe(0);
    expect(cosineSim("", "anything at all")).toBe(0);
  });

  it("dedupeByCosine drops near-identical claims", () => {
    const claims = [
      "namespace deletion breaks downstream pipelines",
      "namespace deletion breaks downstream pipelines everywhere",
      "developers liable for unverified install spikes",
      "developers liable for unverified install spikes",
    ];
    const kept = dedupeByCosine(claims, (c) => c, 0.85);
    expect(kept).toContain("developers liable for unverified install spikes");
    expect(kept.length).toBeLessThan(claims.length);
    for (let i = 0; i < kept.length; i++) {
      for (let j = i + 1; j < kept.length; j++) {
        expect(cosineSim(kept[i], kept[j])).toBeLessThan(0.85);
      }
    }
  });
});
