/**
 * P0-2: macro graph edge-product cap. node_count and average_degree are capped
 * independently, but their product (total edges) must also be capped or a single
 * call at both maximums allocates ~820 MB and blocks the event loop.
 */
import { describe, expect, it } from "vitest";
import { createMacroGraphState, MAX_MACRO_EDGES } from "@murmur/engine";

describe("macro graph edge-product cap (P0-2)", () => {
  it("rejects nodeCount × averageDegree beyond the cap before allocating", () => {
    expect(() =>
      createMacroGraphState({ nodeCount: 100_000, averageDegree: 1024 }),
    ).toThrow(/exceeds cap/);
  });

  it("exposes a sane cap constant", () => {
    expect(MAX_MACRO_EDGES).toBeGreaterThan(0);
    expect(MAX_MACRO_EDGES).toBeLessThanOrEqual(4_000_000);
  });

  it("still builds a valid small graph", () => {
    const state = createMacroGraphState({ nodeCount: 1000, averageDegree: 8 });
    expect(state.nodeCount).toBe(1000);
    expect(state.edgeCount).toBe(8000);
  });

  it("allows a graph exactly at the cap", () => {
    const state = createMacroGraphState({
      nodeCount: MAX_MACRO_EDGES / 8,
      averageDegree: 8,
    });
    expect(state.edgeCount).toBe(MAX_MACRO_EDGES);
  });
});