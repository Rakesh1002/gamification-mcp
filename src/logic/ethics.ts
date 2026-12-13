import { driveLabel } from "../kb/drives";
import { getTechnique } from "../kb/techniques";
import type { Technique } from "../kb/types";
import { techniqueHat } from "./search";

export type Domain = "general" | "health" | "finance" | "education" | "workplace" | "commerce" | "gambling_adjacent";

export interface EthicsInput {
  techniqueIds?: string[];
  designSummary?: string;
  audienceMinors?: boolean;
  realMoney?: boolean;
  domain?: Domain;
}

export type Severity = "low" | "medium" | "high";

export interface EthicsFlag {
  severity: Severity;
  source: string;
  issue: string;
  guardrail: string;
}

const SEV: Record<Severity, number> = { low: 0, medium: 1, high: 2 };

const RANDOM = new Set(["mystery_box", "random_rewards", "lottery", "rolling_rewards"]);
const URGENCY = new Set(["countdown_timer", "fomo_punch", "evanescent_opportunities", "torture_breaks", "magnetic_caps"]);
const PUBLIC_COMPARE = new Set(["leaderboard", "conformity_anchor", "scarlet_letter", "trophy_shelves", "brag_buttons"]);
const LOCK_IN = new Set(["sunk_cost_prison", "rightful_heritage", "progress_loss", "status_quo_sloth"]);
const PAY_TO_SKIP = new Set(["torture_breaks", "anchored_juxtaposition", "boosters", "protection", "magnetic_caps"]);
const FINANCE_SENSITIVE = new Set([
  "streaks",
  "random_rewards",
  "mystery_box",
  "leaderboard",
  "countdown_timer",
  "fomo_punch",
  "evanescent_opportunities",
  "lottery",
  "rolling_rewards",
]);

function techniqueFlags(t: Technique, input: EthicsInput): EthicsFlag[] {
  const flags: EthicsFlag[] = [];
  const src = `technique: ${t.name}`;
  const domain = input.domain ?? "general";

  if (t.id === "scarlet_letter")
    flags.push({ severity: "high", source: src, issue: "Public marks of failure shame users and damage community health.", guardrail: "Do not use publicly. Keep any failure status private to the user and pair it with a recovery path." });

  if (RANDOM.has(t.id) || (t.id === "collection_set" && input.realMoney)) {
    if (input.realMoney)
      flags.push({
        severity: "high",
        source: src,
        issue: "Random rewards combined with real money work like gambling. Several countries regulate or ban paid random rewards (loot boxes) and prize draws.",
        guardrail: "Make random rewards earn-only, publish the odds, exclude minors, and get legal review for the markets you ship in.",
      });
    else
      flags.push({
        severity: "medium",
        source: src,
        issue: "Variable rewards can create compulsive checking loops.",
        guardrail: "Use for occasional delight, not as the core loop. Publish odds and avoid near-miss effects.",
      });
  }

  if (input.audienceMinors && techniqueHat(t) === "black")
    flags.push({
      severity: "high",
      source: src,
      issue: `Black Hat mechanic (${driveLabel(t.drives[0]!)}) aimed at minors, who are more vulnerable to urgency, loss and randomness.`,
      guardrail: "Replace with White Hat alternatives, or limit to gentle, recoverable versions. Never combine with purchases.",
    });

  if (URGENCY.has(t.id) && (input.realMoney || domain === "commerce"))
    flags.push({
      severity: "high",
      source: src,
      issue: "Urgency around purchases. Fake or misleading scarcity and countdowns are treated as deceptive practices by consumer-protection regulators.",
      guardrail: "Only show real deadlines and real stock limits. Never reset a 'final' timer. Avoid urgency on large or irreversible purchases.",
    });
  else if (URGENCY.has(t.id))
    flags.push({ severity: "medium", source: src, issue: "Artificial urgency can stress users and erode trust.", guardrail: "Use real time limits, keep frequency low, and make missing out non-essential." });

  if (PAY_TO_SKIP.has(t.id) && input.realMoney)
    flags.push({
      severity: "medium",
      source: src,
      issue: "Selling relief from friction the product created (pay-to-skip / pay-to-win).",
      guardrail: "Keep a fair free path. Tune waits and limits for user wellbeing first, then monetize convenience, not relief.",
    });

  if (PUBLIC_COMPARE.has(t.id) && (domain === "health" || domain === "finance"))
    flags.push({
      severity: "medium",
      source: src,
      issue: `Public comparison of ${domain} information can expose sensitive data and push unsafe behavior.`,
      guardrail: "Make it opt-in, compare to personal bests rather than others, and never show sensitive values publicly.",
    });

  if (PUBLIC_COMPARE.has(t.id) && domain === "workplace")
    flags.push({
      severity: "medium",
      source: src,
      issue: "Ranking individual employees can feel like surveillance and harm collaboration.",
      guardrail: "Prefer team goals and opt-in recognition. Do not feed gamification data into performance reviews without consent.",
    });

  if (domain === "finance" && FINANCE_SENSITIVE.has(t.id))
    flags.push({
      severity: "high",
      source: src,
      issue: "Gamifying financial activity can encourage frequent or risky transactions. Regulators scrutinize game-like features in investing and trading apps.",
      guardrail: "Reward healthy behaviors (saving, learning, reviewing) instead of transaction volume or risk-taking.",
    });

  if (domain === "health" && (t.id === "leaderboard" || t.id === "progress_loss" || t.id === "streaks"))
    flags.push({
      severity: "medium",
      source: src,
      issue: "Health behaviors vary for medical reasons; pressure to keep up can push users to overdo it or feel ashamed.",
      guardrail: "Add rest days and generous grace, cap daily rewards, and avoid punishing missed days.",
    });

  if (LOCK_IN.has(t.id))
    flags.push({
      severity: "medium",
      source: src,
      issue: "Keeps users through sunk cost or fear of loss rather than value.",
      guardrail: "Offer data export and easy cancellation, disclose conditions upfront, and make losses recoverable.",
    });

  if (t.id === "streaks" && !flags.some((f) => f.source === src))
    flags.push({ severity: "low", source: src, issue: "Streak loss is a common churn trigger and guilt source.", guardrail: "Offer streak freezes or grace days and avoid guilt-trip notifications." });

  if (t.risk === "high" && !flags.some((f) => f.source === src))
    flags.push({ severity: "medium", source: src, issue: t.pitfalls[0] ?? "High manipulation risk if misused.", guardrail: t.implementation.rules.join(" ") });

  return flags;
}

const TEXT_RULES: { re: RegExp; flag: (input: EthicsInput) => Omit<EthicsFlag, "source"> }[] = [
  {
    re: /loot ?box|gacha|random (pack|chest|drop|box)|spin(-| )(the|a)(-| )wheel|prize draw|raffle/i,
    flag: (i) => ({
      severity: i.realMoney ? "high" : "medium",
      issue: "Randomized rewards mentioned.",
      guardrail: "Earn-only, publish odds, exclude minors, legal review if any money is involved.",
    }),
  },
  {
    re: /only \d+ left|limited (time|stock|offer)|countdown|expires? (soon|in)|last chance|hurry|ends (today|tonight)/i,
    flag: () => ({ severity: "medium", issue: "Urgency or scarcity messaging mentioned.", guardrail: "Verify every limit and deadline is real; avoid repeated 'last chance' messages." }),
  },
  {
    re: /auto-?renew|hard to cancel|cancel(lation)? flow|confirmshaming|hidden fee|pre-?checked/i,
    flag: () => ({ severity: "high", issue: "Subscription or consent dark patterns mentioned.", guardrail: "Make cancellation as easy as signup, get explicit consent for renewals, no confirmshaming or pre-checked boxes." }),
  },
  {
    re: /shame|wall of shame|public(ly)? (list|show|display)s? (who|users|people)|call(ing)? out/i,
    flag: () => ({ severity: "high", issue: "Public shaming mentioned.", guardrail: "Keep failure private and recoverable." }),
  },
  {
    re: /\b(trad(e|ing)|invest(ing|ment)?|crypto|stocks?|bet(s|ting)?|wager)\b/i,
    flag: () => ({ severity: "high", issue: "Financial risk-taking appears in a gamified context.", guardrail: "Do not reward transaction volume or risk. Reward education, diversification reviews and long-term saving." }),
  },
  {
    re: /notif(y|ication)s?|push|remind(er)?s?/i,
    flag: () => ({ severity: "low", issue: "Notifications mentioned.", guardrail: "Cap frequency, respect quiet hours, use the user's own goal in copy, no guilt trips." }),
  },
];

export function ethicsReview(input: EthicsInput) {
  const unknown: string[] = [];
  const techniques: Technique[] = [];
  for (const id of input.techniqueIds ?? []) {
    const t = getTechnique(id);
    if (t) techniques.push(t);
    else unknown.push(id);
  }
  const flags: EthicsFlag[] = techniques.flatMap((t) => techniqueFlags(t, input));

  if (input.designSummary) {
    for (const rule of TEXT_RULES) {
      const m = input.designSummary.match(rule.re);
      if (m) flags.push({ ...rule.flag(input), source: `design summary: "${m[0]}"` });
    }
    if (!input.audienceMinors && /\b(kids?|child(ren)?|students?|teens?|under ?1[0-8]|school)\b/i.test(input.designSummary))
      flags.push({
        severity: "medium",
        source: "design summary",
        issue: "The summary suggests the audience may include minors, but audience_minors was not set.",
        guardrail: "Re-run with audience_minors=true if any users may be under 18.",
      });
  }

  flags.sort((a, b) => SEV[b.severity] - SEV[a.severity]);
  const level: Severity | "none" = flags.length ? flags[0]!.severity : "none";
  const blackCount = techniques.filter((t) => techniqueHat(t) === "black").length;
  const whiteCount = techniques.filter((t) => techniqueHat(t) === "white").length;

  const counterweights: { id: string; name: string; why: string }[] = [];
  if (blackCount > 0 && blackCount >= whiteCount) {
    const picks: [string, string][] = [
      ["higher_meaning", "gives users a positive reason to act, so urgency is not the only one"],
      ["plant_picker", "restores a sense of control and choice"],
      ["instant_feedback", "makes progress feel earned and competent"],
      ["mentorship", "replaces pressure with support from people"],
      ["protection", "makes losses recoverable"],
    ];
    for (const [id, why] of picks) {
      const t = getTechnique(id)!;
      if (!techniques.includes(t)) counterweights.push({ id, name: t.name, why });
    }
  }

  return {
    overallRisk: level,
    techniquesReviewed: techniques.map((t) => ({ id: t.id, name: t.name, hat: techniqueHat(t), risk: t.risk })),
    unknownTechniqueIds: unknown,
    balance: { whiteHat: whiteCount, blackHat: blackCount, neutral: techniques.length - whiteCount - blackCount },
    flags,
    counterweights: counterweights.slice(0, 3),
    checklist: [
      "Would users still endorse this mechanic if they fully understood how it works?",
      "Can users leave, cancel and export their data as easily as they joined?",
      "Is every deadline, limit and scarcity claim real?",
      "Are losses recoverable (grace periods, freezes, restore)?",
      "Is anything random tied to money? If so: odds disclosed, minors excluded, legal review done.",
      "Is sensitive data (health, money, failures) private by default?",
      "Do metrics include wellbeing guardrails (opt-outs, complaints, regret signals), not only engagement?",
    ],
  };
}
