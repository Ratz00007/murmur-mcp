/**
 * Host security & resource-governance tests (P0-1, P0-3, P0-4).
 * Imports the app factory directly (no auto-listen) and exercises it over a
 * real ephemeral-port HTTP socket. Run: npx vitest run tests/unit/host-security.test.ts
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as os from "node:os";
import * as path from "node:path";
import * as fs from "node:fs";
import { once } from "node:events";
import type { AddressInfo } from "node:net";
import { createHostApp, parseTokens, type HostApp } from "../../packages/host/src/app.js";

const TOK_A = "tok_alice";
const TOK_B = "tok_bob";

function initBody(id = 1) {
  return JSON.stringify({
    jsonrpc: "2.0",
    id,
    method: "initialize",
    params: {
      protocolVersion: "2025-06-18",
      capabilities: {},
      clientInfo: { name: "sec-test", version: "1" },
    },
  });
}

async function startApp(opts: Partial<Parameters<typeof createHostApp>[0]> = {}) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "murmur-host-sec-"));
  const app = createHostApp({
    dataRoot: dataDir,
    tokens: new Map([
      [TOK_A, "alice"],
      [TOK_B, "bob"],
    ]),
    ...opts,
  });
  app.server.listen(0);
  await once(app.server, "listening");
  const port = (app.server.address() as AddressInfo).port;
  const base = `http://127.0.0.1:${port}/mcp`;
  return { app, base, dataDir };
}

async function initialize(base: string, token: string): Promise<string> {
  const r = await fetch(base, {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
    },
    body: initBody(),
  });
  expect(r.status).toBe(200);
  const sid = r.headers.get("mcp-session-id");
  expect(sid).toBeTruthy();
  await fetch(base, {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      "mcp-session-id": sid!,
    },
    body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }),
  });
  return sid!;
}

describe("parseTokens userId validation (P0-4)", () => {
  it("accepts a safe id", () => {
    expect(parseTokens(JSON.stringify({ "acme-prod": "t" })).size).toBe(1);
  });
  it("rejects ids with path separators", () => {
    expect(() => parseTokens(JSON.stringify({ "acme/prod": "t" }))).toThrow();
  });
  it("rejects '.' and '..'", () => {
    expect(() => parseTokens(JSON.stringify({ "..": "t" }))).toThrow();
    expect(() => parseTokens(JSON.stringify({ ".": "t" }))).toThrow();
  });
  it("rejects ids that would sanitize-collide", () => {
    // both would map to the same dir under the old loose sanitizer
    expect(() => parseTokens(JSON.stringify({ "a/b": "t1", a_b: "t2" }))).toThrow();
  });
});

describe("host session ownership (P0-1)", () => {
  let ctx: Awaited<ReturnType<typeof startApp>>;
  beforeAll(async () => {
    ctx = await startApp();
  });
  afterAll(() => {
    ctx.app.close();
    ctx.app.server.close();
    fs.rmSync(ctx.dataDir, { recursive: true, force: true });
  });

  it("rejects a valid token addressing another tenant's session with 403", async () => {
    const bobSid = await initialize(ctx.base, TOK_B);
    const r = await fetch(ctx.base, {
      method: "POST",
      headers: {
        authorization: `Bearer ${TOK_A}`,
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        "mcp-session-id": bobSid,
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }),
    });
    expect(r.status).toBe(403);
  });

  it("allows the owning token to use its own session", async () => {
    const bobSid = await initialize(ctx.base, TOK_B);
    const r = await fetch(ctx.base, {
      method: "POST",
      headers: {
        authorization: `Bearer ${TOK_B}`,
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        "mcp-session-id": bobSid,
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }),
    });
    expect(r.status).toBe(200);
  });
});

describe("host resource limits (P0-3)", () => {
  it("rejects an oversized body with 413", async () => {
    const ctx = await startApp({ maxBodyBytes: 1024 });
    try {
      const r = await fetch(ctx.base, {
        method: "POST",
        headers: {
          authorization: `Bearer ${TOK_A}`,
          "content-type": "application/json",
          accept: "application/json, text/event-stream",
        },
        body: "x".repeat(4096),
      });
      expect(r.status).toBe(413);
    } finally {
      ctx.app.close();
      ctx.app.server.close();
      fs.rmSync(ctx.dataDir, { recursive: true, force: true });
    }
  });

  it("caps the session registry and evicts the oldest", async () => {
    const ctx = await startApp({ maxSessions: 2 });
    try {
      await initialize(ctx.base, TOK_A);
      await initialize(ctx.base, TOK_A);
      await initialize(ctx.base, TOK_A);
      expect(ctx.app.sessions.size).toBeLessThanOrEqual(2);
    } finally {
      ctx.app.close();
      ctx.app.server.close();
      fs.rmSync(ctx.dataDir, { recursive: true, force: true });
    }
  });

  it("sets defensive server timeouts", async () => {
    const ctx = await startApp();
    try {
      expect(ctx.app.server.headersTimeout).toBe(20_000);
      expect(ctx.app.server.requestTimeout).toBe(120_000);
      expect(ctx.app.server.keepAliveTimeout).toBe(5_000);
    } finally {
      ctx.app.close();
      ctx.app.server.close();
      fs.rmSync(ctx.dataDir, { recursive: true, force: true });
    }
  });
});