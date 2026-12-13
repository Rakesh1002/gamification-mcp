import { driveLabel, getDrive } from "../kb/drives";
import { getTechnique } from "../kb/techniques";
import type { Technique } from "../kb/types";
import { techniqueHat } from "./search";

export interface SpecInput {
  techniqueIds: string[];
  stack?: string;
  desiredAction?: string;
}

export function implementationSpec(input: SpecInput) {
  const techniques: Technique[] = [];
  const unknown: string[] = [];
  for (const id of input.techniqueIds) {
    const t = getTechnique(id);
    if (t) {
      if (!techniques.includes(t)) techniques.push(t);
    } else unknown.push(id);
  }

  const dataModel = [
    "// Shared foundation: one event stream feeds every mechanic.",
    "interface GamificationEvent { id: string; userId: string; type: string; occurredAt: string; idempotencyKey: string; props?: Record<string, unknown> }",
    "interface MechanicFlag { mechanicId: string; enabled: boolean; cohort?: 'treatment' | 'holdout' }",
    "",
    ...techniques.flatMap((t) => [`// ${t.name} (${driveLabel(t.drives[0]!)})`, t.implementation.dataModel, ""]),
  ].join("\n");

  const events = techniques.flatMap((t) => t.implementation.events.map((e) => ({ event: e, technique: t.name })));
  const rules = [
    "Process gamification from server-side domain events, never from client-reported claims.",
    "Make every award idempotent (idempotencyKey) so retries and replays cannot double-award.",
    "Compute day boundaries in the user's timezone.",
    "Put each mechanic behind a feature flag with a holdout cohort.",
    ...techniques.flatMap((t) => t.implementation.rules.map((r) => `${t.name}: ${r}`)),
  ];

  const kpis = [...new Set(techniques.flatMap((t) => getDrive(t.drives[0]!).metrics))];
  const blackHat = techniques.filter((t) => techniqueHat(t) === "black");

  return {
    stack: input.stack ?? "TypeScript (translate types to your stack's idioms)",
    desiredAction: input.desiredAction,
    techniques: techniques.map((t) => ({ id: t.id, name: t.name, drives: t.drives.map(driveLabel), risk: t.risk })),
    unknownTechniqueIds: unknown,
    dataModel,
    events,
    serverRules: rules,
    analytics: {
      kpis,
      guardrailMetrics: [
        "notification opt-out rate",
        "uninstall / cancellation rate after mechanic exposure",
        "support complaints mentioning the mechanic",
        "share of users who disable or hide the mechanic",
      ],
    },
    experiment: {
      design: "Randomized holdout: 10-20% of eligible users do not see the mechanic. Run for at least 2-4 weeks to get past novelty effects.",
      primaryMetric: input.desiredAction ? `rate of "${input.desiredAction}" per active user` : kpis[0] ?? "target behavior rate",
      secondaryMetrics: kpis.slice(0, 4),
      decisionRule: "Ship only if the primary metric improves and no guardrail metric worsens significantly.",
      noveltyCheck: "Compare week 1 vs week 4 effect; a fading lift means the mechanic needs deeper (White Hat) motivation.",
    },
    rolloutChecklist: [
      "Event schema reviewed and documented.",
      "Anti-abuse: rate limits, duplicate detection, bot filtering.",
      "Accessibility: reduced motion, screen-reader text for badges and progress.",
      "Copy reviewed: no guilt trips, no fake urgency.",
      ...(blackHat.length ? [`Black Hat mechanics present (${blackHat.map((t) => t.name).join(", ")}): run ethics_review before launch.`] : []),
      "Kill switch per mechanic.",
    ],
  };
}
