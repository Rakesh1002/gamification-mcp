import { DRIVES, driveLabel } from "./kb/drives";
import { PHASES } from "./kb/phases";
import { PLAYER_TYPES } from "./kb/playerTypes";
import { DISCLAIMER, SHORT_ATTRIBUTION } from "./kb/sources";
import { TECHNIQUES } from "./kb/techniques";
import type { CoreDrive, Phase, Technique } from "./kb/types";
import { techniqueHat } from "./logic/search";

const list = (items: string[]) => items.map((i) => `- ${i}`).join("\n");

export const TOOL_GUIDE = [
  "framework_overview: start here; the model in brief and which tool to use when.",
  "get_core_drive: details of one core drive (1-8 or 'sensation').",
  "search_techniques / get_technique: browse the technique catalog with filters, or open one.",
  "recommend_techniques: best techniques for one desired user action in your app category.",
  "design_player_journey: a plan across Discovery, Onboarding, Scaffolding and Endgame.",
  "strategy_dashboard: business metrics, users, desired actions, feedback mechanics and incentives in one worksheet.",
  "analyze_octalysis_profile: score a design 0-10 per drive and get balance, risks and fixes.",
  "ethics_review: check a design for dark patterns and Black Hat over-use.",
  "implementation_spec: data models, events, server rules, analytics and an experiment plan for chosen techniques.",
];

export function overviewMarkdown(): string {
  const drives = DRIVES.filter((d) => d.number)
    .map((d) => `| ${d.number} | ${d.name} | ${d.hat} hat | ${d.brain} | ${d.summary} |`)
    .join("\n");
  return [
    "# Gamification design with the 8 Core Drives",
    "",
    "Good gamification is not points, badges and leaderboards. It is designing for *why* people act. The Octalysis framework groups those reasons into eight Core Drives. Every engaging experience leans on some of them.",
    "",
    "| # | Core Drive | Hat | Brain | In short |",
    "|---|---|---|---|---|",
    drives,
    "",
    "Hidden ninth drive: **Sensation** (physical and sensory pleasure).",
    "",
    "## Two lenses",
    "- **White Hat vs Black Hat.** Drives at the top of the octagon (1-3) make people feel good and in control, but lack urgency. Drives at the bottom (6-8) create urgency and obsession, but leave a bad aftertaste if overused. Good designs use Black Hat sparingly and honestly, then let users settle into White Hat motivation.",
    "- **Left Brain vs Right Brain.** Left-side drives (2, 4, 6) are extrinsic: you want the goal or the reward. Right-side drives (3, 5, 7) are intrinsic: the activity is rewarding in itself. Extrinsic motivation tends to collapse when rewards stop; intrinsic motivation lasts.",
    "",
    "## Four experience phases",
    ...PHASES.map((p) => `- **${p.name}:** ${p.goal}`),
    "",
    "## Player types (Bartle)",
    ...PLAYER_TYPES.map((p) => `- **${p.name}:** ${p.summary} Drives: ${p.drives.map(driveLabel).join(", ")}.`),
    "",
    `The catalog has ${TECHNIQUES.length} techniques mapped to drives, phases, player types and app categories.`,
    "",
    "## Suggested workflow for a coding agent",
    "1. strategy_dashboard: write down metrics, users and desired actions.",
    "2. design_player_journey, or recommend_techniques for a single behavior.",
    "3. analyze_octalysis_profile on the planned design, then ethics_review.",
    "4. implementation_spec for the chosen techniques, then build it.",
    "",
    "## Tools",
    list(TOOL_GUIDE),
    "",
    "---",
    DISCLAIMER,
  ].join("\n");
}

export function driveMarkdown(d: CoreDrive): string {
  const techniques = TECHNIQUES.filter((t) => t.drives.includes(d.id));
  const primary = techniques.filter((t) => t.drives[0] === d.id);
  const secondary = techniques.filter((t) => t.drives[0] !== d.id);
  return [
    `# ${driveLabel(d.id)}`,
    "",
    `**Hat:** ${d.hat} · **Brain:** ${d.brain} · **Position:** ${d.position}`,
    "",
    d.summary,
    "",
    `*Feels like:* ${d.feelsLike}`,
    "",
    "## Psychology",
    d.psychology,
    "",
    "## Use when",
    list(d.useWhen),
    "",
    "## Design tips",
    list(d.designTips),
    "",
    "## Risks",
    list(d.risks),
    "",
    "## Anti-patterns",
    list(d.antiPatterns),
    "",
    "## Metrics to watch",
    list(d.metrics),
    "",
    "## Techniques",
    primary.length ? "Primary: " + primary.map((t) => `${t.name} (\`${t.id}\`)`).join(", ") : "",
    secondary.length ? "Also uses this drive: " + secondary.map((t) => `${t.name} (\`${t.id}\`)`).join(", ") : "",
    "",
    `_${SHORT_ATTRIBUTION}_`,
  ]
    .filter((l) => l !== undefined)
    .join("\n");
}

export function techniqueMarkdown(t: Technique): string {
  return [
    `# ${t.name}${t.gtNumber ? ` (Game Technique #${t.gtNumber})` : ""}`,
    "",
    `**id:** \`${t.id}\` · **Drives:** ${t.drives.map(driveLabel).join(", ")} · **Hat:** ${techniqueHat(t)} · **Manipulation risk:** ${t.risk}`,
    `**Phases:** ${t.phases.join(", ")} · **Player types:** ${t.playerTypes.join(", ")}`,
    t.fits.length ? `**Fits:** ${t.fits.join(", ")}` : "**Fits:** not recommended for any category",
    t.aliases.length ? `**Also known as:** ${t.aliases.join(", ")}` : "",
    "",
    t.summary,
    "",
    "## Why it works",
    t.whyItWorks,
    "",
    "## Implementation",
    "```ts",
    t.implementation.dataModel,
    "```",
    t.implementation.events.length ? `**Events:** ${t.implementation.events.map((e) => `\`${e}\``).join(", ")}` : "",
    "",
    "**Rules:**",
    list(t.implementation.rules),
    "",
    "## Pitfalls",
    list(t.pitfalls),
    "",
    "## Examples",
    list(t.examples),
    "",
    `_${SHORT_ATTRIBUTION}_`,
  ].join("\n");
}

export function phaseMarkdown(p: Phase): string {
  return [
    `# ${p.order}. ${p.name}`,
    "",
    `**Goal:** ${p.goal}`,
    `**Ends when:** ${p.endsWhen}`,
    "",
    "## Key questions",
    list(p.keyQuestions),
    "",
    `## Drives to emphasize\n${p.emphasisDrives.map(driveLabel).join(", ")}`,
    "",
    "## Techniques",
    list(p.techniques.map((id) => `\`${id}\``)),
    "",
    "## Common mistakes",
    list(p.mistakes),
    "",
    "## Metrics",
    list(p.metrics),
  ].join("\n");
}

export function techniqueLine(t: Technique): string {
  return `- **${t.name}** (\`${t.id}\`): ${t.summary} [${t.drives.map((d) => (d === "sensation" ? "Sensation" : d.toUpperCase())).join("+")}, ${techniqueHat(t)} hat, risk ${t.risk}]`;
}
