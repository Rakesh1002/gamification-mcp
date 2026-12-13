import { describe, expect, it } from "vitest";
import worker, { type Env } from "../src/index";

const ctx = { waitUntil() {}, passThroughOnException() {}, props: {} } as unknown as ExecutionContext;
const PROTOCOL = "2025-06-18";

async function call(body: unknown, env: Env = {}, headers: Record<string, string> = {}) {
  const res = await worker.fetch(
    new Request("http://localhost:8787/mcp", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        "mcp-protocol-version": PROTOCOL,
        // Workers always set Host; Node's Request does not.
        host: "localhost:8787",
        ...headers,
      },
      body: JSON.stringify(body),
    }),
    env,
    ctx,
  );
  const text = await res.text();
  const type = res.headers.get("content-type") ?? "";
  let json: any = null;
  if (type.includes("text/event-stream")) {
    const data = text
      .split("\n")
      .filter((l) => l.startsWith("data:"))
      .map((l) => l.slice(5).trim())
      .filter(Boolean);
    json = data.length ? JSON.parse(data[data.length - 1]!) : null;
  } else if (text) {
    json = JSON.parse(text);
  }
  return { status: res.status, json, res };
}

let nextId = 1;
const rpc = (method: string, params: Record<string, unknown> = {}) => call({ jsonrpc: "2.0", id: nextId++, method, params });

describe("MCP over Streamable HTTP", () => {
  it("initializes", async () => {
    const r = await rpc("initialize", {
      protocolVersion: PROTOCOL,
      capabilities: {},
      clientInfo: { name: "vitest", version: "0" },
    });
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    expect(r.json.result.serverInfo.name).toBe("gamification-mcp");
    expect(r.json.result.capabilities.tools).toBeDefined();
    expect(r.json.result.instructions).toContain("Core Drives");
  });

  it("lists all ten tools, read-only", async () => {
    const r = await rpc("tools/list");
    const tools = r.json.result.tools as { name: string; annotations?: { readOnlyHint?: boolean }; inputSchema: unknown }[];
    expect(tools.map((t) => t.name).sort()).toEqual(
      [
        "analyze_octalysis_profile",
        "design_player_journey",
        "ethics_review",
        "framework_overview",
        "get_core_drive",
        "get_technique",
        "implementation_spec",
        "recommend_techniques",
        "search_techniques",
        "strategy_dashboard",
      ].sort(),
    );
    tools.forEach((t) => expect(t.annotations?.readOnlyHint).toBe(true));
  });

  const cases: [string, Record<string, unknown>, string][] = [
    ["framework_overview", {}, "8 Core Drives"],
    ["get_core_drive", { drive: "7" }, "Unpredictability & Curiosity"],
    ["search_techniques", { query: "invite friends", limit: 3 }, "technique(s)"],
    ["get_technique", { id: "boss_fight" }, "Game Technique #14"],
    ["recommend_techniques", { desired_action: "finish account setup", app_category: "b2b_saas", style: "white_hat" }, "Techniques for"],
    ["design_player_journey", { app_category: "fitness", target_behavior: "run three times a week" }, "Endgame"],
    [
      "analyze_octalysis_profile",
      { scores: { cd1: 2, cd2: 8, cd3: 3, cd4: 6, cd5: 4, cd6: 7, cd7: 6, cd8: 8 }, app_category: "game", include_svg: true },
      "<svg",
    ],
    [
      "strategy_dashboard",
      {
        product: "Habitly",
        app_category: "health",
        business_metrics: ["weekly active users", "30-day retention", "premium conversion"],
        users: [{ name: "Busy parents", player_type: "achiever" }],
        desired_actions: [{ action: "log a habit daily", metric: "weekly active users" }],
      },
      "Strategy dashboard",
    ],
    ["ethics_review", { technique_ids: ["countdown_timer", "lottery"], real_money: true, domain: "commerce" }, "overall risk **high**"],
    ["implementation_spec", { technique_ids: ["streaks", "progress_bar"], stack: "Next.js + Postgres" }, "interface Streak"],
  ];

  for (const [name, args, expected] of cases) {
    it(`calls ${name}`, async () => {
      const r = await rpc("tools/call", { name, arguments: args });
      expect(r.status).toBe(200);
      expect(r.json.result.isError ?? false, JSON.stringify(r.json.result.content)).toBe(false);
      expect(r.json.result.content[0].text).toContain(expected);
      expect(r.json.result.structuredContent).toBeDefined();
    });
  }

  it("returns a tool error for unknown input", async () => {
    const r = await rpc("tools/call", { name: "get_technique", arguments: { id: "no_such_thing" } });
    expect(r.json.result.isError).toBe(true);
  });

  it("lists and reads resources", async () => {
    const list = await rpc("resources/list");
    const uris = (list.json.result.resources as { uri: string }[]).map((r) => r.uri);
    expect(uris).toContain("gamify://overview");
    expect(uris).toContain("gamify://techniques/streaks");
    const templates = await rpc("resources/templates/list");
    expect(templates.json.result.resourceTemplates.length).toBe(3);
    const read = await rpc("resources/read", { uri: "gamify://drives/cd5" });
    expect(read.json.result.contents[0].text).toContain("Social Influence & Relatedness");
    const phase = await rpc("resources/read", { uri: "gamify://phases/endgame" });
    expect(phase.json.result.contents[0].text).toContain("Endgame");
  });

  it("lists and gets prompts", async () => {
    const list = await rpc("prompts/list");
    expect((list.json.result.prompts as { name: string }[]).map((p) => p.name).sort()).toEqual(
      ["audit_gamification", "design_onboarding", "gamify_feature"].sort(),
    );
    const p = await rpc("prompts/get", { name: "design_onboarding", arguments: { product: "Budget app", first_session_goal: "set a savings goal" } });
    expect(p.json.result.messages[0].content.text).toContain("Budget app");
  });

  it("returns 429 when the rate limiter refuses", async () => {
    const env: Env = { RATE_LIMITER: { limit: async () => ({ success: false }) } as unknown as RateLimit };
    const r = await call({ jsonrpc: "2.0", id: 99, method: "tools/list", params: {} }, env);
    expect(r.status).toBe(429);
    expect(r.res.headers.get("retry-after")).toBe("60");
  });

  it("allows a browser preflight from another origin", async () => {
    const res = await worker.fetch(
      new Request("http://localhost:8787/mcp", {
        method: "OPTIONS",
        headers: { host: "localhost:8787", origin: "https://example.com", "access-control-request-method": "POST", "access-control-request-headers": "content-type" },
      }),
      {},
      ctx,
    );
    expect(res.status).toBeLessThan(300);
    expect(res.headers.get("access-control-allow-origin")).toBeTruthy();
  });
});

describe("host allowlist", () => {
  const init = (host: string) =>
    worker.fetch(
      new Request(`https://${host}/mcp`, {
        method: "POST",
        headers: {
          host,
          "content-type": "application/json",
          accept: "application/json, text/event-stream",
          "mcp-protocol-version": PROTOCOL,
        },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list", params: {} }),
      }),
      {},
      ctx,
    );
  it("accepts the public custom domain", async () => {
    expect((await init("gamify.roushan.xyz")).status).toBe(200);
  });
  it("rejects other hostnames", async () => {
    expect((await init("evil.example.com")).status).toBe(403);
  });
});

describe("plain HTTP routes", () => {
  const get = (path: string) => worker.fetch(new Request(`http://localhost:8787${path}`), {}, ctx);
  it("serves the landing page with client configs", async () => {
    const res = await get("/");
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain("http://localhost:8787/mcp");
    expect(html).toContain("claude mcp add --transport http gamify");
  });
  it("serves llms.txt and health", async () => {
    expect((await get("/llms.txt")).status).toBe(200);
    const h = await (await get("/health")).json<{ ok: boolean }>();
    expect(h.ok).toBe(true);
  });
  it("404s unknown paths", async () => {
    expect((await get("/nope")).status).toBe(404);
  });
});
