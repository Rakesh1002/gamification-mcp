# Gamification MCP

A free, public [Model Context Protocol](https://modelcontextprotocol.io) server that gives coding agents a working knowledge of the **8 Core Drives** (Octalysis) gamification framework. Game and app developers can use it to design, review and build gamification that motivates people without manipulating them.

- **MCP endpoint:** `https://gamification-mcp.comfyfw.workers.dev/mcp` (Streamable HTTP, stateless, read-only, no auth)
- **Landing page with setup for each client:** https://gamification-mcp.comfyfw.workers.dev
- Runs on Cloudflare Workers. It makes no LLM calls: the server supplies structured knowledge, rubrics and specs, and your agent does the reasoning.

> **Unofficial.** This project summarizes ideas from Yu-kai Chou's book *[Actionable Gamification: Beyond Points, Badges, and Leaderboards](https://yukaichou.com/gamification-book/)* and his Octalysis framework, in its own words. It contains no text from the book and is not affiliated with or endorsed by the author or The Octalysis Group. Read the book for the full framework and case studies.

## Connect your agent

Replace the URL if you self-host.

**Claude Code**
```bash
claude mcp add --transport http gamify https://gamification-mcp.comfyfw.workers.dev/mcp
```
Or commit a project `.mcp.json`:
```json
{ "mcpServers": { "gamify": { "type": "http", "url": "https://gamification-mcp.comfyfw.workers.dev/mcp" } } }
```

**Cursor** (`~/.cursor/mcp.json` or `.cursor/mcp.json`)
```json
{ "mcpServers": { "gamify": { "url": "https://gamification-mcp.comfyfw.workers.dev/mcp" } } }
```

**VS Code / GitHub Copilot** (workspace `.mcp.json` or `~/.copilot/mcp-config.json`)
```json
{ "mcpServers": { "gamify": { "type": "http", "url": "https://gamification-mcp.comfyfw.workers.dev/mcp" } } }
```
Older setups use `.vscode/mcp.json` with `{"servers": {"gamify": {"type": "http", "url": "…"}}}`.

**Windsurf / Devin Desktop** (`.devin/mcp_config.json` or `~/.config/devin/mcp_config.json`)
```json
{ "mcpServers": { "gamify": { "url": "https://gamification-mcp.comfyfw.workers.dev/mcp", "transport": "http" } } }
```
Older Windsurf builds use `~/.codeium/windsurf/mcp_config.json` with `"serverUrl"`.

**OpenAI Codex CLI** (`~/.codex/config.toml`)
```toml
[mcp_servers.gamify]
url = "https://gamification-mcp.comfyfw.workers.dev/mcp"
```

**Gemini CLI** (`~/.gemini/settings.json`)
```json
{ "mcpServers": { "gamify": { "httpUrl": "https://gamification-mcp.comfyfw.workers.dev/mcp" } } }
```

**Claude Desktop / claude.ai:** go to Customize → Connectors → **+ Add** → *Add custom connector*. Paste the URL and choose *No sign-in*.

**Clients that only speak stdio**
```json
{ "mcpServers": { "gamify": { "command": "npx", "args": ["-y", "mcp-remote", "https://gamification-mcp.comfyfw.workers.dev/mcp"] } } }
```

## What's inside

| Tool | Use it to |
|---|---|
| `framework_overview` | Start here: the drives, White/Black Hat, Left/Right Brain, the four phases, and which tool to use when |
| `get_core_drive` | Get deep detail on one drive (1-8 or `sensation`) |
| `search_techniques` / `get_technique` | Browse 65 techniques by text, drive, phase, hat, player type, app category or risk; each has an implementation recipe |
| `recommend_techniques` | Rank techniques for one desired user action in your app category |
| `design_player_journey` | Plan Discovery → Onboarding → Scaffolding → Endgame |
| `strategy_dashboard` | Build a worksheet of business metrics, users, desired actions, feedback mechanics and incentives |
| `analyze_octalysis_profile` | Score a design 0-10 per drive and get its balance, risks and fixes, plus an octagon SVG |
| `ethics_review` | Find dark patterns: paid randomness, fake urgency, shame, lock-in, and risks for minors, money and health |
| `implementation_spec` | Turn chosen techniques into data models, an event catalog, server rules, KPIs, an A/B plan and a rollout checklist |

**Resources**
- `gamify://overview` and `gamify://sources`
- `gamify://drives/{id}`
- `gamify://techniques/{id}`
- `gamify://phases/{id}`

**Prompts**
- `gamify_feature`
- `audit_gamification`
- `design_onboarding`

App categories: `fitness`, `learning`, `productivity`, `commerce`, `community`, `fintech`, `health`, `b2b_saas`, `game`.

### Things to ask your agent

- "Use gamify to design onboarding for our habit tracker, white hat only, then implement it."
- "Audit the streak and badge code in `src/rewards` with gamify and fix the riskiest parts."
- "Get an implementation spec from gamify for weekly leagues and build it with Postgres."

## Endpoints

| Path | What |
|---|---|
| `POST /mcp` | MCP Streamable HTTP endpoint |
| `GET /` | Landing page with client setup |
| `GET /llms.txt` | Plain-text summary for agents |
| `GET /health` | Health check |

`/mcp` is rate limited to about 120 requests per minute per IP. Over the limit it returns HTTP 429 with `Retry-After`.

## Develop and self-host

```bash
npm install          # .npmrc sets legacy-peer-deps (the agents package has many optional peers)
npm test             # knowledge-base integrity, logic, and MCP protocol tests
npm run dev          # http://localhost:8787/mcp
npx @modelcontextprotocol/inspector --cli http://localhost:8787/mcp --transport http --method tools/list
npm run deploy       # wrangler deploy (needs your Cloudflare account)
```

Stack: [`agents`](https://www.npmjs.com/package/agents) `createMcpHandler` (stateless, a fresh `McpServer` per request), `@modelcontextprotocol/server` v2, `zod` v4, and the Workers Rate Limiting binding.

Layout:
- `src/kb/`: drives, techniques, phases, player types, app profiles and sources (all original wording)
- `src/logic/`: search, recommendations, journey, profile analysis, ethics, dashboard, spec
- `src/server.ts`: MCP tools, resources and prompts
- `src/index.ts`: HTTP routing and rate limiting

## Sources and accuracy

- Core Drive names, numbering, and White/Black Hat and Left/Right Brain placement follow the author's [public framework page](https://yukaichou.com/gamification-examples/octalysis-complete-gamification-framework/).
- The four experience phases, the Strategy Dashboard elements and the Bartle player-type mapping follow the author's public articles (listed at `gamify://sources`).
- "Game Technique #N" numbers appear only where the author's public site confirms them.
- Technique drive mappings, app-category drive mixes, implementation recipes, scoring heuristics and ethics rules are this project's own design guidance.
- `ethics_review` is design guidance, not legal advice.

## License

Code: MIT. The Octalysis framework and the book are the work of Yu-kai Chou; this project only summarizes publicly discussed concepts, with attribution.
