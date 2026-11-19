/**
 * murmur-mcp-host application factory.
 *
 * Builds the HTTP MCP app WITHOUT listening, so it can be unit-tested in
 * isolation. `index.ts` is the thin entrypoint that reads env, calls this,
 * and listens. All resource governance lives here:
 *   - bearer-token auth with per-session OWNERSHIP checks (no cross-tenant IDOR)
 *   - strict userId validation (no sanitization collisions / path escape)
 *   - bounded, TTL-evicted session registry (no unbounded SQLite handles)
 *   - request body size cap + server timeouts (no slowloris / heap exhaustion)
 *   - per-session request serialization (no interleaved tool calls)
 */
import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
  type Server,
} from "node:http";
import * as path from "node:path";
import * as fs from "node:fs";
import { randomUUID } from "node:crypto";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { ServerContext } from "../../server/src/session.js";
import { buildServer } from "../../server/src/server.js";
import { log } from "../../server/src/logging.js";

export const MAX_SESSIONS = 256;
export const SESSION_TTL_MS = 30 * 60 * 1000;
export const MAX_BODY_BYTES = 4 * 1024 * 1024; // 4 MiB
export const USER_ID_RE = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$/;

/** { userId: token } — the only credential source. Fail closed + validate ids. */
export function parseTokens(raw: string | undefined): Map<string, string> {
  const map = new Map<string, string>();
  if (!raw) return map;
  let obj: Record<string, unknown>;
  try {
    obj = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    throw new Error("MURMUR_HOST_TOKENS must be a JSON object of { userId: token }");
  }
  const seenDirs = new Set<string>();
  for (const [userId, token] of Object.entries(obj)) {
    if (typeof token !== "string" || token.length === 0) continue;
    if (!USER_ID_RE.test(userId) || userId === "." || userId === "..") {
      throw new Error(
        `MURMUR_HOST_TOKENS userId must match ${USER_ID_RE} and not be '.'/'..': '${userId}'`,
      );
    }
    const safe = userId.replace(/[^a-zA-Z0-9._-]/g, "_");
    if (seenDirs.has(safe)) {
      throw new Error(`MURMUR_HOST_TOKENS userId sanitization collision: '${userId}'`);
    }
    seenDirs.add(safe);
    map.set(token, userId);
  }
  return map;
}

export interface Session {
  transport: StreamableHTTPServerTransport;
  ctx: ServerContext;
  userId: string;
  lastSeen: number;
  queue: Promise<void>;
}

export interface HostOptions {
  dataRoot: string;
  tokens: Map<string, string>;
  maxSessions?: number;
  sessionTtlMs?: number;
  maxBodyBytes?: number;
}

export interface HostApp {
  server: Server;
  sessions: Map<string, Session>;
  handleMcp: (req: IncomingMessage, res: ServerResponse) => Promise<void>;
  close: () => void;
}

export function createHostApp(opts: HostOptions): HostApp {
  const DATA_ROOT = path.resolve(opts.dataRoot);
  const TOKENS = opts.tokens;
  const maxSessions = opts.maxSessions ?? MAX_SESSIONS;
  const ttl = opts.sessionTtlMs ?? SESSION_TTL_MS;
  const maxBody = opts.maxBodyBytes ?? MAX_BODY_BYTES;
  const sessions = new Map<string, Session>();

  function userIdFor(req: IncomingMessage): string | null {
    const auth = req.headers.authorization;
    if (!auth?.startsWith("Bearer ")) return null;
    return TOKENS.get(auth.slice(7).trim()) ?? null;
  }

  function sendJson(res: ServerResponse, status: number, body: unknown): void {
    res.writeHead(status, {
      "content-type": "application/json",
      "access-control-allow-origin": "*",
    });
    res.end(JSON.stringify(body));
  }

  function userDataDir(userId: string): string {
    // userIds are validated by parseTokens to be filesystem-safe and unique.
    const safe = userId.replace(/[^a-zA-Z0-9._-]/g, "_");
    const dir = path.join(DATA_ROOT, "users", safe);
    fs.mkdirSync(path.join(dir, ".murmur"), { recursive: true });
    return dir;
  }

  function dropSession(sid: string): void {
    const s = sessions.get(sid);
    if (!s) return;
    try {
      s.transport.close();
    } catch {
      /* ignore */
    }
    try {
      s.ctx.close();
    } catch {
      /* ignore */
    }
    sessions.delete(sid);
  }

  function evictSessions(): void {
    const now = Date.now();
    for (const [sid, s] of sessions) {
      if (now - s.lastSeen > ttl) dropSession(sid);
    }
    while (sessions.size >= maxSessions) {
      const oldest = sessions.keys().next().value as string | undefined;
      if (oldest === undefined) break;
      dropSession(oldest);
    }
  }

  async function createSession(userId: string): Promise<Session> {
    evictSessions();
    const ctx = new ServerContext(userDataDir(userId));
    const server = buildServer(ctx);
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: () => randomUUID(),
      enableJsonResponse: true,
    });
    await server.connect(transport);
    const session: Session = {
      transport,
      ctx,
      userId,
      lastSeen: Date.now(),
      queue: Promise.resolve(),
    };
    transport.onclose = () => {
      try {
        ctx.close();
      } catch {
        /* ignore */
      }
      if (transport.sessionId) sessions.delete(transport.sessionId);
    };
    return session;
  }

  async function handleMcp(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const userId = userIdFor(req);
    if (!userId) {
      sendJson(res, 401, { error: "unauthorized: valid Bearer token required" });
      return;
    }

    const len = Number(req.headers["content-length"] ?? 0);
    if (Number.isFinite(len) && len > maxBody) {
      sendJson(res, 413, { error: "request body too large" });
      req.destroy();
      return;
    }
    // NOTE: chunked bodies (no Content-Length) are bounded by server.requestTimeout
    // below. We deliberately do NOT attach a 'data' listener here: the MCP SDK
    // reads the raw body itself, and any competing stream listener either drains
    // it (-32700 Parse error) or stalls it. Declared oversized bodies are rejected
    // above; undeclared slow uploads are cut off by the request timeout.

    const sid =
      typeof req.headers["mcp-session-id"] === "string"
        ? req.headers["mcp-session-id"]
        : undefined;

    let session: Session | undefined = sid ? sessions.get(sid) : undefined;

    // P0-1: a valid token must OWN the session it addresses.
    if (session && session.userId !== userId) {
      sendJson(res, 403, { error: "session does not belong to this token" });
      return;
    }

    if (!session) {
      session = await createSession(userId);
      await session.transport.handleRequest(req, res);
      const assignedId = session.transport.sessionId;
      if (assignedId) {
        sessions.set(assignedId, session);
      } else {
        try {
          session.transport.close();
        } catch {
          /* ignore */
        }
        session.ctx.close();
      }
      return;
    }

    session.lastSeen = Date.now();
    // P1-3: serialize requests per session so tool calls never interleave.
    const s = session;
    s.queue = s.queue
      .then(() => s.transport.handleRequest(req, res))
      .catch((err) => {
        log.warn(`host session request failed: ${String(err)}`);
      });
    await s.queue;
  }

  const server = createServer(async (req, res) => {
    try {
      if (req.method === "OPTIONS") {
        res.writeHead(204, {
          "access-control-allow-origin": "*",
          "access-control-allow-methods": "GET, POST, OPTIONS",
          "access-control-allow-headers": "authorization, content-type, mcp-session-id",
          "access-control-max-age": "86400",
        });
        res.end();
        return;
      }

      const url = new URL(req.url ?? "/", "http://localhost");

      if (req.method === "GET" && url.pathname === "/health") {
        sendJson(res, 200, {
          ok: true,
          service: "murmur-mcp-host",
          sessions: sessions.size,
        });
        return;
      }

      if (url.pathname === "/mcp") {
        await handleMcp(req, res);
        return;
      }

      sendJson(res, 404, { error: "not found" });
    } catch (err) {
      log.error(`host: ${err instanceof Error ? (err.stack ?? err.message) : String(err)}`);
      if (!res.headersSent) {
        sendJson(res, 500, { error: "internal server error" });
      } else {
        res.end();
      }
    }
  });

  server.headersTimeout = 20_000;
  server.requestTimeout = 120_000;
  server.keepAliveTimeout = 5_000;

  function close(): void {
    for (const sid of [...sessions.keys()]) dropSession(sid);
  }

  return { server, sessions, handleMcp, close };
}