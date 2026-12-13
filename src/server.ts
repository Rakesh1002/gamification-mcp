import { McpServer, ResourceTemplate } from "@modelcontextprotocol/server";
import { z } from "zod";
import { driveMarkdown, overviewMarkdown, phaseMarkdown, techniqueLine, techniqueMarkdown, TOOL_GUIDE } from "./format";
import { getAppProfile } from "./kb/appProfiles";
import { DRIVES, driveLabel, getDrive, resolveDrive } from "./kb/drives";
import { getPhase, PHASES } from "./kb/phases";
import { DISCLAIMER, SHORT_ATTRIBUTION, SOURCES, sourcesMarkdown } from "./kb/sources";
import { getTechnique, resolveTechnique, TECHNIQUES } from "./kb/techniques";
import { APP_CATEGORIES, DRIVE_IDS, PHASE_IDS, PLAYER_TYPE_IDS, type DriveId, type PhaseId } from "./kb/types";
import { analyzeProfile, SCORING_RUBRIC } from "./logic/analyze";
import { strategyDashboard } from "./logic/dashboard";
import { ethicsReview } from "./logic/ethics";
import { designPlayerJourney, recommendTechniques } from "./logic/recommend";
import { searchTechniques } from "./logic/search";
import { implementationSpec } from "./logic/spec";

export const SERVER_NAME = "gamification-mcp";
export const SERVER_VERSION = "1.0.0";

const READ_ONLY = { readOnlyHint: true, idempotentHint: true, openWorldHint: false, destructiveHint: false } as const;

const appCategory = z
  .enum(APP_CATEGORIES)
  .describe(`App category: ${APP_CATEGORIES.join(", ")}. Pick the closest; use "game" for games.`);
const phase = z.enum(PHASE_IDS).describe("Experience phase: discovery, onboarding, scaffolding or endgame.");
const playerTypes = z.array(z.enum(PLAYER_TYPE_IDS)).max(4).describe("Bartle player types to target: achiever, explorer, socializer, killer.");
const minors = z.boolean().describe("True if any users may be under 18. Excludes high-risk and Black Hat-heavy mechanics.");
const style = z
  .enum(["white_hat", "balanced", "any"])
  .describe("white_hat = avoid Black Hat (scarcity, randomness, loss); balanced (default) = allow honest light use; any = no filtering.");
const text = (max = 1000) => z.string().min(1).max(max);

type Content = { type: "text"; text: string };
function ok(textOut: string, structured?: Record<string, unknown>) {
  return {
    content: [{ type: "text", text: textOut } as Content],
    ...(structured ? { structuredContent: structured } : {}),
  };
}
function fail(message: string) {
  return { content: [{ type: "text", text: message } as Content], isError: true };
}

const variable = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export function createServer(): McpServer {
  const server = new McpServer(
    { name: SERVER_NAME, version: SERVER_VERSION, title: "Gamification Design (8 Core Drives)" },
    {
      instructions: [
        "Design and review gamification for apps and games with the 8 Core Drives (Octalysis) framework.",
        "Workflow: strategy_dashboard -> design_player_journey or recommend_techniques -> analyze_octalysis_profile -> ethics_review -> implementation_spec.",
        ...TOOL_GUIDE,
        "Prefer White Hat motivation; use Black Hat mechanics sparingly, honestly and never on minors with money involved.",
        SHORT_ATTRIBUTION,
      ].join("\n"),
    },
  );

  // ─────────────────────────── Tools ───────────────────────────

  server.registerTool(
    "framework_overview",
    {
      title: "Framework overview",
      description:
        "Start here. Explains the 8 Core Drives, White/Black Hat, Left/Right Brain, the four experience phases, player types, and which tool to use when.",
      annotations: READ_ONLY,
    },
    async () =>
      ok(overviewMarkdown(), {
        drives: DRIVES.map((d) => ({ id: d.id, number: d.number, name: d.name, hat: d.hat, brain: d.brain, summary: d.summary })),
        phases: PHASES.map((p) => ({ id: p.id, name: p.name, goal: p.goal })),
        techniqueCount: TECHNIQUES.length,
        appCategories: [...APP_CATEGORIES],
        sources: SOURCES,
        disclaimer: DISCLAIMER,
      }),
  );

  server.registerTool(
    "get_core_drive",
    {
      title: "Get a core drive",
      description:
        "Full details for one core drive: psychology, when to use it, design tips, risks, anti-patterns, metrics and its techniques. Accepts 1-8, 'cd3', a name like 'Scarcity & Impatience', or 'sensation'.",
      inputSchema: z.object({ drive: text(80).describe("Drive number (1-8), id (cd1..cd8, sensation) or name.") }),
      annotations: READ_ONLY,
    },
    async ({ drive }) => {
      const d = resolveDrive(drive);
      if (!d) return fail(`Unknown drive "${drive}". Use 1-8, cd1..cd8, a drive name, or "sensation".`);
      return ok(driveMarkdown(d), {
        ...d,
        techniques: TECHNIQUES.filter((t) => t.drives.includes(d.id)).map((t) => ({ id: t.id, name: t.name, primary: t.drives[0] === d.id })),
      });
    },
  );

  server.registerTool(
    "search_techniques",
    {
      title: "Search techniques",
      description: `Search the catalog of ${TECHNIQUES.length} gamification techniques by free text and filters (drive, phase, hat, player type, app category, maximum manipulation risk). Returns ranked ids; open one with get_technique.`,
      inputSchema: z.object({
        query: z.string().max(300).optional().describe("Free text, e.g. 'daily habit', 'invite friends', 'onboarding checklist'."),
        drive: z.enum(DRIVE_IDS).optional().describe("Filter by drive: cd1..cd8 or sensation."),
        phase: phase.optional(),
        hat: z.enum(["white", "black", "neutral"]).optional().describe("Filter by the hat of the technique's primary drive."),
        player_type: z.enum(PLAYER_TYPE_IDS).optional(),
        app_category: appCategory.optional(),
        max_risk: z.enum(["low", "medium", "high"]).optional().describe("Exclude techniques above this manipulation risk."),
        limit: z.number().int().min(1).max(50).optional().describe("Max results (default 10)."),
      }),
      annotations: READ_ONLY,
    },
    async (a) => {
      const hits = searchTechniques(
        {
          query: a.query,
          drive: a.drive,
          phase: a.phase,
          hat: a.hat,
          playerType: a.player_type,
          appCategory: a.app_category,
          maxRisk: a.max_risk,
        },
        a.limit ?? 10,
      );
      if (!hits.length) return ok("No techniques match. Loosen the filters or try other words.", { results: [] });
      return ok(
        [`${hits.length} technique(s):`, "", ...hits.map((h) => techniqueLine(h.technique))].join("\n"),
        {
          results: hits.map((h) => ({
            id: h.technique.id,
            name: h.technique.name,
            summary: h.technique.summary,
            drives: h.technique.drives,
            phases: h.technique.phases,
            risk: h.technique.risk,
            score: h.score,
          })),
        },
      );
    },
  );

  server.registerTool(
    "get_technique",
    {
      title: "Get a technique",
      description:
        "Full technique card: why it works, implementation recipe (TypeScript data model, events, server rules), pitfalls, examples, drives, phases and fit. Accepts an id (e.g. 'streaks') or name.",
      inputSchema: z.object({ id: text(80).describe("Technique id or name, e.g. 'progress_bar' or 'Boss Fight'.") }),
      annotations: READ_ONLY,
    },
    async ({ id }) => {
      const t = resolveTechnique(id);
      if (!t) {
        const near = searchTechniques({ query: id }, 5).map((h) => h.technique.id);
        return fail(`Unknown technique "${id}".${near.length ? ` Did you mean: ${near.join(", ")}?` : " Use search_techniques."}`);
      }
      return ok(techniqueMarkdown(t), { ...t });
    },
  );

  server.registerTool(
    "recommend_techniques",
    {
      title: "Recommend techniques for a behavior",
      description:
        "Rank techniques for one desired user action (e.g. 'log a workout every day', 'invite a teammate', 'finish setup') in an app category. Returns reasons, how to apply each, and what to watch out for.",
      inputSchema: z.object({
        desired_action: text(300).describe("The behavior you want users to do, in plain words."),
        app_category: appCategory,
        phase: phase.optional(),
        style: style.optional(),
        audience_minors: minors.optional(),
        player_types: playerTypes.optional(),
        limit: z.number().int().min(1).max(20).optional().describe("Max results (default 6)."),
      }),
      annotations: READ_ONLY,
    },
    async (a) => {
      const recs = recommendTechniques({
        desiredAction: a.desired_action,
        appCategory: a.app_category,
        phase: a.phase,
        style: a.style,
        audienceMinors: a.audience_minors,
        playerTypes: a.player_types,
        limit: a.limit,
      });
      const profile = getAppProfile(a.app_category);
      const md = [
        `# Techniques for "${a.desired_action}" (${profile.name})`,
        "",
        ...recs.flatMap((r, i) => [
          `## ${i + 1}. ${r.name} (\`${r.id}\`)`,
          `${r.primaryDrive} · ${r.hat} hat · risk ${r.risk}`,
          `- Why: ${r.reasons.join("; ") || "general fit"}`,
          `- Apply: ${r.howToApply}`,
          `- Watch out: ${r.watchOut}`,
          "",
        ]),
        "## Category cautions",
        ...profile.cautions.map((c) => `- ${c}`),
        "",
        "Next: get_technique for the full implementation recipe, or implementation_spec for several at once.",
      ].join("\n");
      return ok(md, { recommendations: recs, cautions: profile.cautions });
    },
  );

  server.registerTool(
    "design_player_journey",
    {
      title: "Design the player journey",
      description:
        "Plan gamification across the four experience phases (Discovery, Onboarding, Scaffolding, Endgame) for an app category and target behavior. For each phase: goal, drives to emphasize, techniques with reasons, metrics and mistakes to avoid.",
      inputSchema: z.object({
        app_category: appCategory,
        target_behavior: text(300).describe("The main long-term behavior you want, e.g. 'practice Spanish 10 minutes a day'."),
        player_types: playerTypes.optional(),
        audience_minors: minors.optional(),
        style: style.optional(),
      }),
      annotations: READ_ONLY,
    },
    async (a) => {
      const plan = designPlayerJourney({
        appCategory: a.app_category,
        targetBehavior: a.target_behavior,
        playerTypes: a.player_types,
        audienceMinors: a.audience_minors,
        style: a.style,
      });
      const md = [
        `# Player journey: ${plan.targetBehavior} (${plan.appCategory})`,
        "",
        ...plan.phases.flatMap((p) => [
          `## ${p.name}`,
          `**Goal:** ${p.goal}  `,
          `**Ends when:** ${p.endsWhen}  `,
          `**Emphasize:** ${p.drives.join(", ")}`,
          "",
          ...p.techniques.map((t) => `- **${t.name}** (\`${t.id}\`): ${t.why}`),
          "",
          `Metrics: ${p.metrics.join("; ")}`,
          `Avoid: ${p.avoid.join(" ")}`,
          "",
        ]),
        "## Cautions for this category",
        ...plan.cautions.map((c) => `- ${c}`),
      ].join("\n");
      return ok(md, plan as unknown as Record<string, unknown>);
    },
  );

  server.registerTool(
    "analyze_octalysis_profile",
    {
      title: "Analyze a Core Drive profile",
      description:
        "Score an existing or planned design on the 8 Core Drives and get its motivational character, White/Black Hat and Left/Right Brain balance, risks, gaps versus a typical app in the category, and techniques to fix the gaps. " +
        SCORING_RUBRIC,
      inputSchema: z.object({
        scores: z
          .object({
            cd1: z.number().min(0).max(10).describe("Epic Meaning & Calling"),
            cd2: z.number().min(0).max(10).describe("Development & Accomplishment"),
            cd3: z.number().min(0).max(10).describe("Empowerment of Creativity & Feedback"),
            cd4: z.number().min(0).max(10).describe("Ownership & Possession"),
            cd5: z.number().min(0).max(10).describe("Social Influence & Relatedness"),
            cd6: z.number().min(0).max(10).describe("Scarcity & Impatience"),
            cd7: z.number().min(0).max(10).describe("Unpredictability & Curiosity"),
            cd8: z.number().min(0).max(10).describe("Loss & Avoidance"),
          })
          .describe("0-10 per core drive. " + SCORING_RUBRIC),
        app_category: appCategory.optional(),
        audience_minors: minors.optional(),
        include_svg: z.boolean().optional().describe("Also return the octagon chart as SVG text (it is always in structuredContent.svg)."),
      }),
      annotations: READ_ONLY,
    },
    async (a) => {
      const r = analyzeProfile(a.scores, { appCategory: a.app_category, audienceMinors: a.audience_minors });
      const t = r.totals;
      const md = [
        "# Core Drive profile",
        "",
        "| Drive | Score |",
        "|---|---|",
        ...Object.entries(r.scores).map(([id, v]) => `| ${driveLabel(id as DriveId)} | ${v} |`),
        "",
        `**Character:** ${r.character}`,
        `**White Hat:** ${t.whiteHat} (${Math.round(t.whiteHatShare * 100)}%) · **Black Hat:** ${t.blackHat} (${Math.round(t.blackHatShare * 100)}%) · **Neutral:** ${t.neutral}`,
        `**Left brain (extrinsic):** ${t.leftBrain} · **Right brain (intrinsic):** ${t.rightBrain} · **Balance:** ${t.balance}`,
        "",
        "## Findings",
        ...(r.findings.length ? r.findings.map((f) => `- [${f.severity}] ${f.message}`) : ["- No major issues detected."]),
        "",
        ...(r.suggestions.length
          ? ["## Strengthen", ...r.suggestions.flatMap((s) => [`**${s.drive}:**`, ...s.techniques.map((x) => `- ${x.name} (\`${x.id}\`): ${x.summary}`)])]
          : []),
        "",
        "Note: hat/brain ratios and the balance score are this server's heuristics for design review.",
        ...(a.include_svg ? ["", "## Octagon chart (SVG)", "```svg", r.svg, "```"] : ["", "The octagon chart is in structuredContent.svg (or call again with include_svg=true)."]),
      ].join("\n");
      return ok(md, r as unknown as Record<string, unknown>);
    },
  );

  server.registerTool(
    "strategy_dashboard",
    {
      title: "Strategy dashboard",
      description:
        "Build a strategy dashboard worksheet: Business Metrics, Users (player types), Desired Actions (win-states), Feedback Mechanics (triggers) and Incentives (rewards). Suggests mechanics and rewards per desired action and checks that each action is tied to a business metric.",
      inputSchema: z.object({
        product: text(200).describe("Product name and one-line description."),
        app_category: appCategory,
        business_metrics: z.array(text(200)).min(1).max(20).describe("Ranked business outcomes, e.g. 'weekly active learners', 'paid conversion'."),
        users: z
          .array(
            z.object({
              name: text(100),
              description: z.string().max(300).optional(),
              player_type: z.enum(PLAYER_TYPE_IDS).optional(),
            }),
          )
          .max(10)
          .describe("User segments."),
        desired_actions: z
          .array(z.object({ action: text(200), metric: z.string().max(200).optional().describe("The business metric this action moves.") }))
          .min(1)
          .max(20)
          .describe("Actions you want users to take."),
      }),
      annotations: READ_ONLY,
    },
    async (a) => {
      const d = strategyDashboard({
        product: a.product,
        appCategory: a.app_category,
        businessMetrics: a.business_metrics,
        users: a.users.map((u) => ({ name: u.name, description: u.description, playerType: u.player_type })),
        desiredActions: a.desired_actions,
      });
      const s = d.sections;
      const md = [
        `# Strategy dashboard: ${d.product}`,
        "",
        "## 1. Business Metrics",
        ...s["1. Business Metrics (Game Objectives)"],
        "",
        "## 2. Users",
        ...s["2. Users (Players)"].map((u) => `- **${u.name}**${u.playerType ? ` (${u.playerType})` : ""}: ${u.respondsTo.length ? "responds to " + u.respondsTo.join(", ") : u.note}`),
        "",
        "## 3. Desired Actions → Win-States",
        ...s["3. Desired Actions (Win-States)"].map(
          (x) => `- **${x.desiredAction}** → ${x.winState} [metric: ${x.businessMetric ?? "MISSING"}; phase: ${x.likelyPhase}]`,
        ),
        "",
        "## 4. Feedback Mechanics",
        ...s["4. Feedback Mechanics (Triggers)"].map((x) => `- ${x.desiredAction}: ${x.mechanics.map((m) => `${m.name} (\`${m.id}\`)`).join(", ")}`),
        "",
        "## 5. Incentives",
        ...Object.entries(s["5. Incentives (Rewards)"].rewardTypes).map(([k, v]) => `- ${k}: ${v}`),
        ...s["5. Incentives (Rewards)"].perAction.map((x) => `- ${x.desiredAction}: ${x.incentives.map((m) => `${m.name} (\`${m.id}\`)`).join(", ")}`),
        "",
        ...(d.warnings.length ? ["## Warnings", ...d.warnings.map((w) => `- ${w}`), ""] : []),
        "## Next steps",
        ...d.nextSteps.map((n, i) => `${i + 1}. ${n}`),
      ].join("\n");
      return ok(md, d as unknown as Record<string, unknown>);
    },
  );

  server.registerTool(
    "ethics_review",
    {
      title: "Ethics & dark-pattern review",
      description:
        "Review planned techniques and/or a free-text design summary for manipulation and dark-pattern risk: Black Hat over-use, paid randomness, fake urgency, shame, lock-in, and risks specific to minors, money, health and workplace. Returns flags with guardrails, White Hat counterweights and a checklist.",
      inputSchema: z.object({
        technique_ids: z.array(text(80)).max(30).optional().describe("Technique ids from the catalog."),
        design_summary: z.string().max(4000).optional().describe("Plain description of the mechanics, copy and monetization."),
        audience_minors: minors.optional(),
        real_money: z.boolean().optional().describe("True if purchases, payments, prizes or cash value are involved."),
        domain: z
          .enum(["general", "health", "finance", "education", "workplace", "commerce", "gambling_adjacent"])
          .optional()
          .describe("Product domain, for domain-specific risks."),
      }),
      annotations: READ_ONLY,
    },
    async (a) => {
      if (!a.technique_ids?.length && !a.design_summary) return fail("Provide technique_ids, design_summary, or both.");
      const r = ethicsReview({
        techniqueIds: a.technique_ids,
        designSummary: a.design_summary,
        audienceMinors: a.audience_minors,
        realMoney: a.real_money,
        domain: a.domain,
      });
      const md = [
        `# Ethics review: overall risk **${r.overallRisk}**`,
        "",
        r.techniquesReviewed.length
          ? `Techniques: ${r.techniquesReviewed.map((t) => `${t.name} (${t.hat})`).join(", ")}`
          : "No catalog techniques given.",
        r.unknownTechniqueIds.length ? `Unknown ids ignored: ${r.unknownTechniqueIds.join(", ")}` : "",
        "",
        "## Flags",
        ...(r.flags.length ? r.flags.map((f) => `- **[${f.severity}]** ${f.issue} _(${f.source})_\n  → ${f.guardrail}`) : ["- None found. Still run the checklist below."]),
        "",
        ...(r.counterweights.length ? ["## White Hat counterweights", ...r.counterweights.map((c) => `- ${c.name} (\`${c.id}\`): ${c.why}`), ""] : []),
        "## Checklist",
        ...r.checklist.map((c) => `- [ ] ${c}`),
        "",
        "This is design guidance, not legal advice. Check the rules for your markets.",
      ].join("\n");
      return ok(md, r as unknown as Record<string, unknown>);
    },
  );

  server.registerTool(
    "implementation_spec",
    {
      title: "Implementation spec",
      description:
        "Turn chosen technique ids into a build spec for a coding agent: combined TypeScript data models, event catalog, server-side rules and anti-abuse checks, KPIs, guardrail metrics, an A/B experiment plan and a rollout checklist.",
      inputSchema: z.object({
        technique_ids: z.array(text(80)).min(1).max(15).describe("Technique ids, e.g. ['streaks','progress_bar','group_quest']."),
        stack: z.string().max(200).optional().describe("Target stack, e.g. 'Next.js + Postgres', 'Unity + PlayFab'."),
        desired_action: z.string().max(300).optional().describe("The behavior being targeted, used for the experiment's primary metric."),
      }),
      annotations: READ_ONLY,
    },
    async (a) => {
      const s = implementationSpec({ techniqueIds: a.technique_ids, stack: a.stack, desiredAction: a.desired_action });
      if (!s.techniques.length) return fail(`None of these ids are known: ${s.unknownTechniqueIds.join(", ")}. Use search_techniques.`);
      const md = [
        `# Implementation spec`,
        `Stack: ${s.stack}`,
        `Techniques: ${s.techniques.map((t) => `${t.name} (\`${t.id}\`)`).join(", ")}`,
        s.unknownTechniqueIds.length ? `Unknown ids ignored: ${s.unknownTechniqueIds.join(", ")}` : "",
        "",
        "## Data model",
        "```ts",
        s.dataModel,
        "```",
        "",
        "## Events",
        "| Event | Technique |",
        "|---|---|",
        ...s.events.map((e) => `| \`${e.event}\` | ${e.technique} |`),
        "",
        "## Server rules",
        ...s.serverRules.map((r) => `- ${r}`),
        "",
        "## Analytics",
        `KPIs: ${s.analytics.kpis.join("; ")}`,
        `Guardrails: ${s.analytics.guardrailMetrics.join("; ")}`,
        "",
        "## Experiment",
        `- Design: ${s.experiment.design}`,
        `- Primary metric: ${s.experiment.primaryMetric}`,
        `- Secondary: ${s.experiment.secondaryMetrics.join("; ")}`,
        `- Decision: ${s.experiment.decisionRule}`,
        `- Novelty: ${s.experiment.noveltyCheck}`,
        "",
        "## Rollout checklist",
        ...s.rolloutChecklist.map((c) => `- [ ] ${c}`),
      ].join("\n");
      return ok(md, s as unknown as Record<string, unknown>);
    },
  );

  // ───────────────────────── Resources ─────────────────────────

  server.registerResource(
    "overview",
    "gamify://overview",
    { title: "Framework overview", description: "The 8 Core Drives, hats, brains, phases and tools.", mimeType: "text/markdown" },
    async (uri) => ({ contents: [{ uri: uri.href, mimeType: "text/markdown", text: overviewMarkdown() }] }),
  );

  server.registerResource(
    "sources",
    "gamify://sources",
    { title: "Sources & attribution", description: "Attribution, disclaimer and source links.", mimeType: "text/markdown" },
    async (uri) => ({ contents: [{ uri: uri.href, mimeType: "text/markdown", text: sourcesMarkdown() }] }),
  );

  server.registerResource(
    "drive",
    new ResourceTemplate("gamify://drives/{id}", {
      list: async () => ({
        resources: DRIVES.map((d) => ({ uri: `gamify://drives/${d.id}`, name: driveLabel(d.id), mimeType: "text/markdown" })),
      }),
    }),
    { title: "Core drive", description: "One core drive (cd1..cd8, sensation).", mimeType: "text/markdown" },
    async (uri, vars) => {
      const d = resolveDrive(variable(vars.id));
      if (!d) throw new Error(`Unknown drive: ${variable(vars.id)}`);
      return { contents: [{ uri: uri.href, mimeType: "text/markdown", text: driveMarkdown(getDrive(d.id)) }] };
    },
  );

  server.registerResource(
    "technique",
    new ResourceTemplate("gamify://techniques/{id}", {
      list: async () => ({
        resources: TECHNIQUES.map((t) => ({ uri: `gamify://techniques/${t.id}`, name: t.name, description: t.summary, mimeType: "text/markdown" })),
      }),
    }),
    { title: "Technique", description: "One technique card.", mimeType: "text/markdown" },
    async (uri, vars) => {
      const t = getTechnique(variable(vars.id));
      if (!t) throw new Error(`Unknown technique: ${variable(vars.id)}`);
      return { contents: [{ uri: uri.href, mimeType: "text/markdown", text: techniqueMarkdown(t) }] };
    },
  );

  server.registerResource(
    "phase",
    new ResourceTemplate("gamify://phases/{id}", {
      list: async () => ({
        resources: PHASES.map((p) => ({ uri: `gamify://phases/${p.id}`, name: p.name, mimeType: "text/markdown" })),
      }),
    }),
    { title: "Experience phase", description: "discovery, onboarding, scaffolding or endgame.", mimeType: "text/markdown" },
    async (uri, vars) => {
      const id = variable(vars.id) as PhaseId;
      if (!PHASE_IDS.includes(id)) throw new Error(`Unknown phase: ${id}`);
      return { contents: [{ uri: uri.href, mimeType: "text/markdown", text: phaseMarkdown(getPhase(id)) }] };
    },
  );

  // ────────────────────────── Prompts ──────────────────────────

  server.registerPrompt(
    "gamify_feature",
    {
      title: "Gamify a feature",
      description: "Design gamification for one feature and produce a build plan.",
      argsSchema: z.object({
        feature: text(500).describe("The feature or screen."),
        target_behavior: text(300).describe("What you want users to do more of."),
        app_category: z.string().max(40).optional().describe(`One of: ${APP_CATEGORIES.join(", ")}`),
      }),
    },
    async ({ feature, target_behavior, app_category }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: [
              `Design gamification for this feature: ${feature}`,
              `Target behavior: ${target_behavior}${app_category ? `\nApp category: ${app_category}` : ""}`,
              "",
              "Use the gamification MCP tools in this order:",
              "1. recommend_techniques for the target behavior (style 'balanced' unless the audience is vulnerable).",
              "2. get_technique for the top 2-3 picks.",
              "3. analyze_octalysis_profile on the resulting design (score honestly with the rubric).",
              "4. ethics_review with the chosen technique ids.",
              "5. implementation_spec for the final picks, adapted to this codebase.",
              "Then propose concrete code changes: data model, events, UI components and copy.",
            ].join("\n"),
          },
        },
      ],
    }),
  );

  server.registerPrompt(
    "audit_gamification",
    {
      title: "Audit existing gamification",
      description: "Audit current mechanics against the 8 Core Drives and suggest improvements.",
      argsSchema: z.object({
        current_mechanics: text(4000).describe("Describe the current mechanics, or point to the code that implements them."),
        app_category: z.string().max(40).optional().describe(`One of: ${APP_CATEGORIES.join(", ")}`),
      }),
    },
    async ({ current_mechanics, app_category }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: [
              "Audit this product's gamification:",
              current_mechanics,
              app_category ? `App category: ${app_category}` : "",
              "",
              "Steps:",
              "1. Map each mechanic to core drives (get_core_drive / search_techniques help).",
              "2. Score the product 0-10 per drive and call analyze_octalysis_profile.",
              "3. Run ethics_review on the mechanics you found.",
              "4. Recommend the 3 highest-impact changes with recommend_techniques, ranked by effort vs. impact.",
            ].join("\n"),
          },
        },
      ],
    }),
  );

  server.registerPrompt(
    "design_onboarding",
    {
      title: "Design onboarding",
      description: "Design a first-session onboarding that leads to a real first win.",
      argsSchema: z.object({
        product: text(300).describe("The product."),
        first_session_goal: text(300).describe("What a successful first session achieves."),
      }),
    },
    async ({ product, first_session_goal }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: [
              `Design onboarding for: ${product}`,
              `First-session goal: ${first_session_goal}`,
              "",
              "Read gamify://phases/onboarding, then call recommend_techniques with phase 'onboarding' and style 'white_hat'.",
              "Produce: the step-by-step first session (each step = one real user action), where the first win happens, celebration copy, what is deferred to later, and the activation metric to track.",
              "Finish with implementation_spec for the chosen techniques.",
            ].join("\n"),
          },
        },
      ],
    }),
  );

  return server;
}
