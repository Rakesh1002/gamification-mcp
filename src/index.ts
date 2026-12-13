import { createMcpHandler } from "agents/mcp/server";
import { landingHtml, llmsTxt } from "./landing";
import { createServer, SERVER_NAME, SERVER_VERSION } from "./server";

export const PUBLIC_HOSTNAME = "gamify.roushan.xyz";

export interface Env {
  /** Workers Rate Limiting binding (see wrangler.jsonc). Optional so tests and local runs work without it. */
  RATE_LIMITER?: RateLimit;
}

// One handler at module scope; it builds a fresh McpServer per request.
// allowedOriginHostnames "*": the server is public, read-only, stateless and
// uses no cookies or credentials, so browser-based MCP clients on any origin
// may call it; Origin checks would protect nothing here.
const mcp = createMcpHandler(createServer, {
  route: "/mcp",
  // Custom domains need an explicit Host allowlist; localhost covers `wrangler dev` and tests.
  allowedHostnames: [PUBLIC_HOSTNAME, "localhost", "127.0.0.1"],
  allowedOriginHostnames: "*",
  onerror: (err) => console.error("mcp error", err.message),
});

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Expose-Headers": "Retry-After",
};

function rateLimited(): Response {
  return new Response(
    JSON.stringify({
      jsonrpc: "2.0",
      id: null,
      error: { code: -32000, message: "Rate limit exceeded. This free public server allows about 120 requests per minute per IP; retry shortly." },
    }),
    { status: 429, headers: { "Content-Type": "application/json", "Retry-After": "60", ...CORS } },
  );
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    let path = url.pathname;

    if (path === "/mcp/") {
      url.pathname = "/mcp";
      request = new Request(url, request);
      path = "/mcp";
    }

    if (path === "/mcp") {
      if (request.method !== "OPTIONS" && env.RATE_LIMITER) {
        const key = request.headers.get("cf-connecting-ip") ?? "unknown";
        const { success } = await env.RATE_LIMITER.limit({ key });
        if (!success) return rateLimited();
      }
      return mcp(request, env, ctx);
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
    }

    switch (path) {
      case "/":
        return new Response(landingHtml(url.origin), {
          headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=300" },
        });
      case "/llms.txt":
        return new Response(llmsTxt(url.origin), {
          headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=300", ...CORS },
        });
      case "/health":
        return Response.json({ ok: true, name: SERVER_NAME, version: SERVER_VERSION, mcp: `${url.origin}/mcp` }, { headers: CORS });
      case "/favicon.ico":
        return new Response(null, { status: 204 });
      default:
        return Response.json({ error: "Not found", mcp: `${url.origin}/mcp`, docs: `${url.origin}/` }, { status: 404, headers: CORS });
    }
  },
} satisfies ExportedHandler<Env>;
