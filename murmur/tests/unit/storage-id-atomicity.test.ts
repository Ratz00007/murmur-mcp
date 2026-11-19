/**
 * P1-1 / P1-2: storage id minting must be atomic across connections sharing a
 * DB file, and world slugs must not collide under races.
 */
import { afterEach, describe, expect, it } from "vitest";
import * as os from "node:os";
import * as path from "node:path";
import * as fs from "node:fs";
import { openDatabase, Storage } from "@murmur/engine";

const tmpFiles: string[] = [];
function freshDb(): string {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "murmur-store-")), "t.db");
  tmpFiles.push(f);
  return f;
}
afterEach(() => {
  for (const f of tmpFiles.splice(0)) {
    try { fs.rmSync(path.dirname(f), { recursive: true, force: true }); } catch { /* ignore */ }
  }
});

describe("atomic id minting (P1-1)", () => {
  it("mints unique post ids across two connections on the same file", () => {
    const file = freshDb();
    const s1 = new Storage(openDatabase(file));
    const w = s1.createWorld({ name: "atomic", seed: "atomic-seed" });
    const s2 = new Storage(openDatabase(file));
    const ids = new Set<string>();
    for (let i = 0; i < 50; i++) {
      const a = s1.mintPostId(w.id);
      const b = s2.mintPostId(w.id);
      expect(ids.has(a)).toBe(false);
      expect(ids.has(b)).toBe(false);
      ids.add(a);
      ids.add(b);
    }
    expect(ids.size).toBe(100);
    s1.close();
    s2.close();
  });

  it("first mint matches the legacy po_1 derivation", () => {
    const file = freshDb();
    const s = new Storage(openDatabase(file));
    const w = s.createWorld({ name: "first", seed: "first-seed" });
    expect(s.mintPostId(w.id)).toBe("po_1");
    expect(s.mintPostId(w.id)).toBe("po_2");
    s.close();
  });
});

describe("world slug uniqueness (P1-2)", () => {
  it("rejects a duplicate slug at the constraint level", () => {
    const file = freshDb();
    const db = openDatabase(file);
    const s = new Storage(db);
    s.createWorld({ name: "dup", seed: "dup-seed-1" });
    expect(() =>
      db.prepare("INSERT INTO worlds (id, name, slug, description, stage, round, seed, config, created_at, updated_at) VALUES ('w_x','dup','dup','', 'created',0,'s','{}','t','t')").run(),
    ).toThrow(/UNIQUE/i);
    s.close();
  });

  it("auto-suffixes colliding slugs from the same name", () => {
    const file = freshDb();
    const s = new Storage(openDatabase(file));
    const a = s.createWorld({ name: "same-name", seed: "seed-a" });
    const b = s.createWorld({ name: "same-name", seed: "seed-b" });
    expect(a.slug).toBe("same-name");
    expect(b.slug).toBe("same-name-2");
    s.close();
  });
});