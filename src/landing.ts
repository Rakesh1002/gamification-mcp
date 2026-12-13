import { TOOL_GUIDE } from "./format";
import { DRIVES } from "./kb/drives";
import { BOOK, DISCLAIMER } from "./kb/sources";
import { TECHNIQUES } from "./kb/techniques";
import { SERVER_VERSION } from "./server";

export const REPO_URL = "https://github.com/Rakesh1002/gamification-mcp";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function clientConfigs(mcpUrl: string): { client: string; where: string; snippet: string; note?: string }[] {
  return [
    {
      client: "Claude Code",
      where: "Terminal",
      snippet: `claude mcp add --transport http gamify ${mcpUrl}`,
      note: `Or commit a project .mcp.json: {"mcpServers":{"gamify":{"type":"http","url":"${mcpUrl}"}}}`,
    },
    {
      client: "Cursor",
      where: "~/.cursor/mcp.json (global) or .cursor/mcp.json (project)",
      snippet: JSON.stringify({ mcpServers: { gamify: { url: mcpUrl } } }, null, 2),
    },
    {
      client: "VS Code (GitHub Copilot)",
      where: ".mcp.json in the workspace root, or ~/.copilot/mcp-config.json",
      snippet: JSON.stringify({ mcpServers: { gamify: { type: "http", url: mcpUrl } } }, null, 2),
      note: `Older setups use .vscode/mcp.json: {"servers":{"gamify":{"type":"http","url":"${mcpUrl}"}}}`,
    },
    {
      client: "Windsurf / Devin Desktop",
      where: ".devin/mcp_config.json (project) or ~/.config/devin/mcp_config.json",
      snippet: JSON.stringify({ mcpServers: { gamify: { url: mcpUrl, transport: "http" } } }, null, 2),
      note: `Older Windsurf builds: ~/.codeium/windsurf/mcp_config.json with {"mcpServers":{"gamify":{"serverUrl":"${mcpUrl}"}}}`,
    },
    {
      client: "OpenAI Codex CLI",
      where: "~/.codex/config.toml",
      snippet: `[mcp_servers.gamify]\nurl = "${mcpUrl}"`,
    },
    {
      client: "Gemini CLI",
      where: "~/.gemini/settings.json",
      snippet: JSON.stringify({ mcpServers: { gamify: { httpUrl: mcpUrl } } }, null, 2),
    },
    {
      client: "Claude Desktop / claude.ai",
      where: "Customize → Connectors → + Add → Add custom connector",
      snippet: mcpUrl,
      note: 'Paste the URL, click Continue, choose "No sign-in", then Add.',
    },
    {
      client: "Any stdio-only MCP client",
      where: "Client's MCP config (bridges stdio to HTTP)",
      snippet: JSON.stringify({ mcpServers: { gamify: { command: "npx", args: ["-y", "mcp-remote", mcpUrl] } } }, null, 2),
    },
  ];
}

export function landingHtml(origin: string): string {
  const mcpUrl = `${origin}/mcp`;
  const configs = clientConfigs(mcpUrl)
    .map(
      (c) => `<section class="card"><h3>${esc(c.client)}</h3><p class="where">${esc(c.where)}</p><pre><code>${esc(c.snippet)}</code></pre>${
        c.note ? `<p class="note">${esc(c.note)}</p>` : ""
      }</section>`,
    )
    .join("\n");
  const tools = TOOL_GUIDE.map((t) => {
    const [name, ...rest] = t.split(":");
    return `<li><code>${esc(name!)}</code>${esc(rest.join(":"))}</li>`;
  }).join("");
  const drives = DRIVES.filter((d) => d.number)
    .map((d) => `<li class="${d.hat}"><b>CD${d.number}</b> ${esc(d.name)}</li>`)
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Gamification MCP: 8 Core Drives for coding agents</title>
<meta name="description" content="A free, public MCP server that helps coding agents design ethical gamification with the 8 Core Drives framework.">
<style>
  :root { color-scheme: light dark; --bg:#fafaf9; --fg:#1c1917; --muted:#57534e; --card:#fff; --line:#e7e5e4; --accent:#2563eb; --code:#f5f5f4; }
  @media (prefers-color-scheme: dark) { :root { --bg:#0c0a09; --fg:#f5f5f4; --muted:#a8a29e; --card:#1c1917; --line:#292524; --accent:#60a5fa; --code:#292524; } }
  * { box-sizing: border-box; }
  body { margin:0; font:16px/1.55 system-ui,-apple-system,Segoe UI,sans-serif; background:var(--bg); color:var(--fg); }
  main { max-width: 960px; margin: 0 auto; padding: 48px 20px 64px; }
  h1 { font-size: 2rem; line-height:1.2; margin:0 0 8px; }
  h2 { margin-top: 40px; font-size: 1.25rem; }
  h3 { margin: 0 0 4px; font-size: 1rem; }
  .lead { color: var(--muted); font-size: 1.1rem; margin: 0 0 24px; }
  .endpoint { display:flex; gap:8px; align-items:center; flex-wrap:wrap; background:var(--card); border:1px solid var(--line); border-radius:10px; padding:12px 14px; }
  .endpoint code { font-size: 1rem; word-break: break-all; }
  button { font: inherit; padding: 4px 10px; border-radius: 6px; border:1px solid var(--line); background:var(--code); color:var(--fg); cursor:pointer; }
  .grid { display:grid; grid-template-columns: repeat(auto-fill,minmax(280px,1fr)); gap:14px; }
  .card { background:var(--card); border:1px solid var(--line); border-radius:10px; padding:14px; min-width:0; }
  .where, .note { color: var(--muted); font-size: .85rem; margin: 0 0 8px; }
  .note { margin-top: 8px; word-break: break-all; }
  pre { background: var(--code); border-radius: 8px; padding: 10px; overflow-x: auto; margin:0; font-size: .82rem; }
  code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
  ul.drives { list-style:none; padding:0; display:grid; grid-template-columns: repeat(auto-fill,minmax(220px,1fr)); gap:6px; }
  ul.drives li { padding:6px 10px; border-radius:6px; background:var(--card); border:1px solid var(--line); }
  ul.drives li.white { border-left: 4px solid #16a34a; } ul.drives li.black { border-left: 4px solid #dc2626; } ul.drives li.neutral { border-left: 4px solid #64748b; }
  .disclaimer { margin-top: 48px; font-size: .85rem; color: var(--muted); border-top:1px solid var(--line); padding-top: 16px; }
  a { color: var(--accent); }
</style>
</head>
<body>
<main>
  <h1>Gamification MCP</h1>
  <p class="lead">A free, public MCP server that gives your coding agent a working knowledge of the <b>8 Core Drives</b> (Octalysis) gamification framework: ${TECHNIQUES.length} techniques with implementation recipes, journey planning, profile scoring, and an ethics review. No sign-in, no API key.</p>

  <div class="endpoint"><b>MCP endpoint</b> <code id="url">${esc(mcpUrl)}</code> <button type="button" onclick="navigator.clipboard.writeText(document.getElementById('url').textContent)">Copy</button></div>
  <p class="where" style="margin-top:8px">Streamable HTTP · stateless · read-only · rate limited per IP · v${SERVER_VERSION}</p>

  <h2>Connect your agent</h2>
  <div class="grid">${configs}</div>

  <h2>Tools</h2>
  <ul>${tools}</ul>
  <p>Resources: <code>gamify://overview</code>, <code>gamify://drives/{id}</code>, <code>gamify://techniques/{id}</code>, <code>gamify://phases/{id}</code>, <code>gamify://sources</code>. Prompts: <code>gamify_feature</code>, <code>audit_gamification</code>, <code>design_onboarding</code>.</p>

  <h2>Try asking your agent</h2>
  <ul>
    <li>"Use the gamify server to design onboarding for our habit tracker, white hat only."</li>
    <li>"Audit the streak and badge system in <code>src/rewards</code> with gamify and fix the riskiest parts."</li>
    <li>"Build a weekly league leaderboard for our language app: get the implementation spec from gamify and implement it."</li>
  </ul>

  <h2>The 8 Core Drives</h2>
  <ul class="drives">${drives}</ul>
  <p class="where">Green: White Hat (feels good, empowering) · Red: Black Hat (urgency, obsession) · Grey: neither.</p>

  <p>Also: <a href="/llms.txt">/llms.txt</a> · <a href="/health">/health</a> · <a href="${REPO_URL}">Source on GitHub</a></p>

  <p class="disclaimer">${esc(DISCLAIMER)} <a href="${BOOK.page}">${esc(BOOK.title)}</a>.</p>
</main>
</body>
</html>`;
}

export function llmsTxt(origin: string): string {
  const mcpUrl = `${origin}/mcp`;
  return [
    "# Gamification MCP",
    "",
    "> Public, read-only MCP server (Streamable HTTP, no auth) that helps coding agents design ethical gamification for apps and games using the 8 Core Drives (Octalysis) framework.",
    "",
    `MCP endpoint: ${mcpUrl}`,
    `Claude Code: claude mcp add --transport http gamify ${mcpUrl}`,
    `Source: ${REPO_URL}`,
    "",
    "## Tools",
    ...TOOL_GUIDE.map((t) => `- ${t}`),
    "",
    "## Resources",
    "- gamify://overview, gamify://sources",
    "- gamify://drives/{cd1..cd8|sensation}",
    "- gamify://techniques/{id}",
    "- gamify://phases/{discovery|onboarding|scaffolding|endgame}",
    "",
    "## Prompts",
    "- gamify_feature(feature, target_behavior, app_category?)",
    "- audit_gamification(current_mechanics, app_category?)",
    "- design_onboarding(product, first_session_goal)",
    "",
    "## Notes",
    DISCLAIMER,
    "",
  ].join("\n");
}
