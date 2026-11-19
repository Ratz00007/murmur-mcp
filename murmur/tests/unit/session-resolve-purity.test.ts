/**
 * P1-3: resolveWorld with an explicit id is a pure lookup — it must not mutate
 * the shared activeWorldId pointer (activation is explicit via world_init/open).
 */
import { afterEach, describe, expect, it } from "vitest";
import * as os from "node:os";
import * as path from "node:path";
import * as fs from "node:fs";
import { ServerContext } from "../../packages/server/src/session.js";

const dirs: string[] = [];
function freshCtx(): ServerContext {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "murmur-session-"));
  fs.mkdirSync(path.join(dir, ".murmur"), { recursive: true });
  dirs.push(dir);
  return new ServerContext(dir);
}
afterEach(() => {
  for (const d of dirs.splice(0)) {
    try { fs.rmSync(d, { recursive: true, force: true }); } catch { /* ignore */ }
  }
});

describe("resolveWorld purity (P1-3)", () => {
  it("explicit resolve does not change the active pointer", () => {
    const ctx = freshCtx();
    const a = ctx.storage.createWorld({ name: "a", seed: "seed-a" });
    const b = ctx.storage.createWorld({ name: "b", seed: "seed-b" });
    ctx.activeWorldId = a.id;
    const resolved = ctx.resolveWorld(b.id);
    expect(resolved.id).toBe(b.id);
    expect(ctx.activeWorldId).toBe(a.id);
    ctx.close();
  });

  it("implicit resolve still returns the active world", () => {
    const ctx = freshCtx();
    const a = ctx.storage.createWorld({ name: "a", seed: "seed-a" });
    ctx.storage.createWorld({ name: "b", seed: "seed-b" });
    ctx.activeWorldId = a.id;
    expect(ctx.resolveWorld().id).toBe(a.id);
    ctx.close();
  });
});