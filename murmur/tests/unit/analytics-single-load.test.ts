/**
 * P1-4: analytics functions reuse a preloaded post set instead of re-querying.
 * P1-6: writeAtomic / appendJsonl fsync before rename/return.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import * as os from "node:os";
import * as path from "node:path";
import * as fs from "node:fs";
import { openDatabase, Storage, Workspace, crossPlatform, amplification } from "@murmur/engine";

// Intercept fsyncSync (ESM namespaces are not spy-able) while preserving all
// other fs behavior so the engine's durable writes are observable.
vi.mock("node:fs", async (importOriginal) => {
  const actual = await importOriginal<typeof import("node:fs")>();
  return { ...actual, fsyncSync: vi.fn((fd: number) => actual.fsyncSync(fd)) };
});

const dirs: string[] = [];
function freshStore() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "murmur-analytics-"));
  dirs.push(dir);
  const storage = new Storage(openDatabase(path.join(dir, "t.db")));
  const world = storage.createWorld({ name: "load", seed: "load-seed" });
  return { storage, world, dir };
}
afterEach(() => {
  vi.clearAllMocks();
  for (const d of dirs.splice(0)) {
    try { fs.rmSync(d, { recursive: true, force: true }); } catch { /* ignore */ }
  }
});

describe("analytics single-load (P1-4)", () => {
  it("crossPlatform does not query posts when preloaded is supplied", () => {
    const { storage, world } = freshStore();
    const spy = vi.spyOn(storage, "listPosts");
    crossPlatform(storage, world, storage.listEntities(world.id), []);
    expect(spy).not.toHaveBeenCalled();
    storage.close();
  });

  it("amplification does not query posts when preloaded is supplied", () => {
    const { storage, world } = freshStore();
    const spy = vi.spyOn(storage, "listPosts");
    amplification(storage, world, []);
    expect(spy).not.toHaveBeenCalled();
    storage.close();
  });

  it("still queries when preloaded is omitted (backward compatible)", () => {
    const { storage, world } = freshStore();
    const spy = vi.spyOn(storage, "listPosts");
    crossPlatform(storage, world, storage.listEntities(world.id));
    expect(spy).toHaveBeenCalled();
    storage.close();
  });
});

describe("durable writes (P1-6)", () => {
  it("writeAtomic fsyncs and leaves no temp file", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "murmur-ws-"));
    dirs.push(dir);
    fs.mkdirSync(path.join(dir, ".murmur"), { recursive: true });
    const ws = new Workspace(dir);
    const target = path.join(dir, ".murmur", "x.json");
    ws.writeAtomic(target, '{"a":1}');
    expect(vi.mocked(fs.fsyncSync)).toHaveBeenCalled();
    expect(fs.readFileSync(target, "utf8")).toBe('{"a":1}');
    expect(fs.readdirSync(path.join(dir, ".murmur")).some((f) => f.includes(".tmp-"))).toBe(false);
  });

  it("appendJsonl fsyncs the appended record", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "murmur-ws-"));
    dirs.push(dir);
    fs.mkdirSync(path.join(dir, ".murmur"), { recursive: true });
    const ws = new Workspace(dir);
    const file = path.join(dir, ".murmur", "audit.jsonl");
    ws.appendJsonl(file, { op: "test" });
    expect(vi.mocked(fs.fsyncSync)).toHaveBeenCalled();
    expect(fs.readFileSync(file, "utf8")).toContain('"op":"test"');
  });
});