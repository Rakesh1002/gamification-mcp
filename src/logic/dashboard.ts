import { driveLabel } from "../kb/drives";
import { getPlayerType } from "../kb/playerTypes";
import { getTechnique } from "../kb/techniques";
import type { AppCategory, PhaseId, PlayerTypeId } from "../kb/types";
import { scoreForContext } from "./recommend";
import { tokenize } from "./search";

export interface DashboardInput {
  product: string;
  appCategory: AppCategory;
  businessMetrics: string[];
  users: { name: string; description?: string; playerType?: PlayerTypeId }[];
  desiredActions: { action: string; metric?: string }[];
}

const FEEDBACK = [
  "glowing_choice",
  "progress_bar",
  "instant_feedback",
  "quest_list",
  "appointment_dynamics",
  "high_fives",
  "dangling",
  "social_prod",
  "monitor_attachment",
  "step_by_step_overlay",
];

const INCENTIVES = [
  "status_points",
  "achievement_symbols",
  "levels",
  "milestone_unlock",
  "boosters",
  "exchangeable_points",
  "virtual_goods",
  "crowning",
  "sudden_rewards",
  "fixed_action_rewards",
  "trophy_shelves",
];

/** SAPS: the four reward types the author's dashboard article describes. Examples are this project's. */
const SAPS = {
  Status: "a title, level, badge or visible rank earned by the action",
  Access: "early access, a new feature, or entry to a space or event",
  Power: "new abilities: moderation rights, the ability to help or grant things to others, boosters",
  Stuff: "tangible or virtual goods: currency, items, discounts, merchandise",
};

function guessPhase(action: string): PhaseId {
  const a = action.toLowerCase();
  if (/(visit|discover|land|hear about|download|install|sign ?up|register)/.test(a)) return "discovery";
  if (/(first|set ?up|onboard|tutorial|complete profile|activate|connect)/.test(a)) return "onboarding";
  if (/(mentor|create|publish|moderate|lead|organi[sz]e|teach|contribute|refer|invite)/.test(a)) return "endgame";
  return "scaffolding";
}

function linkMetric(action: { action: string; metric?: string }, metrics: string[]): { metric?: string; inferred: boolean } {
  if (action.metric) return { metric: action.metric, inferred: false };
  const at = new Set(tokenize(action.action));
  let best: { m: string; overlap: number } | undefined;
  for (const m of metrics) {
    const overlap = tokenize(m).filter((t) => at.has(t)).length;
    if (overlap > 0 && (!best || overlap > best.overlap)) best = { m, overlap };
  }
  return best ? { metric: best.m, inferred: true } : { inferred: true };
}

function pick(ids: string[], text: string, appCategory: AppCategory, phase: PhaseId, n: number) {
  return ids
    .map((id) => getTechnique(id)!)
    .map((t) => ({ t, s: scoreForContext(t, { text, appCategory, phase, style: "balanced" }).score }))
    .sort((a, b) => b.s - a.s)
    .slice(0, n)
    .map(({ t }) => ({ id: t.id, name: t.name, how: t.summary }));
}

export function strategyDashboard(input: DashboardInput) {
  const warnings: string[] = [];
  if (input.businessMetrics.length < 3) warnings.push("Fewer than 3 business metrics: add the outcomes that define success so desired actions can be tied to them.");
  if (input.businessMetrics.length > 8) warnings.push("More than 8 business metrics: rank and trim them; the dashboard works best with a short, prioritized list.");
  if (input.desiredActions.length === 0) warnings.push("No desired actions listed.");

  const users = input.users.map((u) => {
    const pt = u.playerType ? getPlayerType(u.playerType) : undefined;
    return {
      name: u.name,
      description: u.description,
      playerType: pt?.name,
      respondsTo: pt ? pt.drives.map(driveLabel) : [],
      note: pt ? pt.summary : "Assign a player type (achiever, explorer, socializer, killer) to target drives more precisely.",
    };
  });

  const actions = input.desiredActions.map((a) => {
    const phase = guessPhase(a.action);
    const link = linkMetric(a, input.businessMetrics);
    if (!link.metric) warnings.push(`Desired action "${a.action}" is not linked to any business metric.`);
    return {
      desiredAction: a.action,
      winState: `The user has ${a.action.replace(/^(to )?/i, "").trim()} and sees that it counted.`,
      businessMetric: link.metric ?? null,
      metricLinkInferred: link.inferred,
      likelyPhase: phase,
      feedbackMechanics: pick(FEEDBACK, a.action, input.appCategory, phase, 3),
      incentives: pick(INCENTIVES, a.action, input.appCategory, phase, 3),
    };
  });

  return {
    product: input.product,
    appCategory: input.appCategory,
    sections: {
      "1. Business Metrics (Game Objectives)": input.businessMetrics.map((m, i) => `${i + 1}. ${m}`),
      "2. Users (Players)": users,
      "3. Desired Actions (Win-States)": actions.map(({ desiredAction, winState, businessMetric, likelyPhase }) => ({
        desiredAction,
        winState,
        businessMetric,
        likelyPhase,
      })),
      "4. Feedback Mechanics (Triggers)": actions.map((a) => ({ desiredAction: a.desiredAction, mechanics: a.feedbackMechanics })),
      "5. Incentives (Rewards)": {
        rewardTypes: SAPS,
        perAction: actions.map((a) => ({ desiredAction: a.desiredAction, incentives: a.incentives })),
      },
    },
    alignment: actions.map((a) => ({
      desiredAction: a.desiredAction,
      winState: a.winState,
      businessMetric: a.businessMetric ?? "(missing)",
      aligned: !!a.businessMetric,
    })),
    warnings,
    nextSteps: [
      "Confirm each desired action maps to a business metric and a clear win-state.",
      "Call design_player_journey to place mechanics across Discovery, Onboarding, Scaffolding and Endgame.",
      "Score the planned design with analyze_octalysis_profile and check it with ethics_review.",
      "Call implementation_spec for the chosen technique ids.",
      "Treat this dashboard as a living document and revisit it as metrics come in.",
    ],
  };
}
