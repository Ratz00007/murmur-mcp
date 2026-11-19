/**
 * murmur-mcp-host — hosted HTTP deployment of Murmur.
 *
 * Serves the MCP server over streamable-HTTP with bearer-token auth and
 * per-user workspace isolation. Each authenticated user gets their own
 * .murmur/ data directory (SQLite world store + artifacts), so worlds never
 * leak across tenants.
 *
 * Environment:
 *   PORT                 — listen port (default 8080)
 *   MURMUR_HOST_DATA     — root data dir (default ./data); users/<id> per tenant
 *   MURMUR_HOST_TOKENS   — JSON object { userId: token, ... } (required)
 *
 * This package is the explicit network surface of Murmur. It is deliberately
 * separate from the hermetic stdio server (packages/server), which ships with
 * zero network code and passes the cleanroom gate. The host wraps the same
 * engine and tools — the portability of the MCP surface is the point.
 */
import * as path from "node:path";
import { createHostApp, parseTokens } from "./app.js";
import { log } from "../../server/src/logging.js";

const PORT = Number(process.env.PORT ?? 8080);
const DATA_ROOT = path.resolve(process.env.MURMUR_HOST_DATA ?? "data");
const TOKENS = parseTokens(process.env.MURMUR_HOST_TOKENS);

const app = createHostApp({ dataRoot: DATA_ROOT, tokens: TOKENS });

app.server.listen(PORT, () => {
  log.info(`murmur-mcp-host listening on :${PORT} (data: ${DATA_ROOT})`);
  if (TOKENS.size === 0) {
    log.warn("MURMUR_HOST_TOKENS is not set — all requests will be rejected (401)");
  }
});

const shutdown = (signal: string) => {
  log.info(`received ${signal}, shutting down`);
  app.close();
  app.server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 2000).unref();
};
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
