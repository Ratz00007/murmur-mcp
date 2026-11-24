/**
 * Workspace env contract — contamination regression pins (BACKTEST-5 §9).
 *
 * A MURMUR_WORKSPACE exported in the host shell is inherited by every spawned
 * murmur server, so concurrent Arm B runs silently shared one world. These
 * tests pin the resolution order (the env override wins over the constructor's
 * startDir) and the harness's per-case override, and each case restores the
 * variable so a leak here cannot contaminate sibling tests.
 */
import { afterEach, describe, expect, it } from "vitest";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { findWorkspaceRoot, Workspace } from "@murmur/engine";

const ORIGINAL_WORKSPACE = process.env.MURMUR_WORKSPACE;

function freshTmpDir(): string {
  return mkdtempSync(join(tmpdir(), "murmur-ws-contract-"));
}

function cleanup(...dirs: string[]): void {
  for (const dir of dirs) rmSync(dir, { recursive: true, force: true });
}

afterEach(() => {
  if (ORIGINAL_WORKSPACE === undefined) {
    delete process.env.MURMUR_WORKSPACE;
  } else {
    process.env.MURMUR_WORKSPACE = ORIGINAL_WORKSPACE;
  }
});

describe("workspace env contract", () => {
  it("resolves root from MURMUR_WORKSPACE even when the start dir is elsewhere", () => {
    const tmpA = freshTmpDir();
    const tmpB = freshTmpDir();
    try {
      process.env.MURMUR_WORKSPACE = tmpA;
      expect(new Workspace(tmpB).root).toBe(tmpA);
    } finally {
      cleanup(tmpA, tmpB);
    }
  });

  it("follows MURMUR_WORKSPACE when it flips between cases", () => {
    const tmpA = freshTmpDir();
    const tmpB = freshTmpDir();
    try {
      process.env.MURMUR_WORKSPACE = tmpA;
      expect(new Workspace(tmpB).root).toBe(tmpA);
      process.env.MURMUR_WORKSPACE = tmpB;
      expect(new Workspace(tmpA).root).toBe(tmpB);
    } finally {
      cleanup(tmpA, tmpB);
    }
  });

  it("throws when MURMUR_WORKSPACE is unset and no .murmur/.git marker exists", () => {
    const tmp = freshTmpDir();
    try {
      delete process.env.MURMUR_WORKSPACE;
      expect(() => findWorkspaceRoot(tmp)).toThrow(/no workspace root found/);
    } finally {
      cleanup(tmp);
    }
  });

  it("keeps the Arm B harness forcing a per-case MURMUR_WORKSPACE", () => {
    const harness = readFileSync(
      fileURLToPath(new URL("../../../bench/lib/arm-b-generic.mjs", import.meta.url)),
      "utf8",
    );
    expect(harness).toContain("MURMUR_WORKSPACE: WORKSPACE");
  });
});
