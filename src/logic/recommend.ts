import { getAppProfile } from "../kb/appProfiles";
import { driveLabel, getDrive } from "../kb/drives";
import { getPhase, PHASES } from "../kb/phases";
import { getPlayerType } from "../kb/playerTypes";
import { getTechnique, TECHNIQUES } from "../kb/techniques";
import type { AppCategory, DriveId, PhaseId, PlayerTypeId, Technique } from "../kb/types";
import { techniqueHat, textScore } from "./search";

export type Style = "white_hat" | "balanced" | "any";

export interface RecommendInput {
  desiredAction: string;
  appCategory: AppCategory;
  phase?: PhaseId;
  style?: Style;
  audienceMinors?: boolean;
  playerTypes?: PlayerTypeId[];
  limit?: number;
}

export interface Recommendation {
  id: string;
  name: string;
  primaryDrive: string;
  hat: string;
  risk: string;
  score: number;
  reasons: string[];
  howToApply: string;
  watchOut: string;
}

function excludedForMinors(t: Technique): boolean {
  if (t.risk === "high") return true;
  const hat = techniqueHat(t);
  return hat === "black" && t.risk !== "low";
}

export function scoreForContext(
  t: Technique,
  ctx: { text?: string; appCategory: AppCategory; phase?: PhaseId; style: Style; playerTypes?: PlayerTypeId[] },
): { score: number; reasons: string[] } {
  const reasons: string[] = [];
  let score = 0;
  if (ctx.text) {
    const r = textScore(t, ctx.text);
    if (r.score > 0) {
      score += r.score;
      if (r.matched.length) reasons.push(`matches "${r.matched.join(", ")}"`);
    }
  }
  const profile = getAppProfile(ctx.appCategory);
  if (t.fits.includes(ctx.appCategory)) {
    score += 3;
    reasons.push(`commonly fits ${profile.name.toLowerCase()} products`);
  }
  if (profile.starterTechniques.includes(t.id)) {
    score += 2;
    reasons.push("a recommended starter technique for this category");
  }
  const primary = t.drives[0]!;
  if (primary !== "sensation") {
    const emphasis = profile.driveMix[primary as Exclude<DriveId, "sensation">];
    score += emphasis / 5;
    if (emphasis >= 7) reasons.push(`${driveLabel(primary)} is a strong drive for this category`);
  }
  if (ctx.phase) {
    if (t.phases.includes(ctx.phase)) {
      score += 2;
      reasons.push(`works in the ${getPhase(ctx.phase).name} phase`);
    } else {
      score -= 3;
    }
  }
  if (ctx.playerTypes?.length) {
    const hit = ctx.playerTypes.filter((p) => t.playerTypes.includes(p));
    if (hit.length) {
      score += 1.5 * hit.length;
      reasons.push(`appeals to ${hit.map((p) => getPlayerType(p).name).join(" & ")}s`);
    }
  }
  const hat = techniqueHat(t);
  if (ctx.style === "white_hat") {
    if (hat === "black") score -= 4;
    if (hat === "white") score += 1;
  } else if (ctx.style === "balanced") {
    // Prefer White Hat and neutral techniques when the fit is otherwise similar.
    if (hat === "black") score -= 1.5;
    if (t.risk === "high") score -= 2;
  }
  return { score, reasons };
}

export function recommendTechniques(input: RecommendInput): Recommendation[] {
  const style = input.style ?? "balanced";
  const limit = Math.max(1, Math.min(input.limit ?? 6, 20));
  const scored = TECHNIQUES.filter((t) => t.fits.length > 0)
    .filter((t) => !(input.audienceMinors && excludedForMinors(t)))
    .filter((t) => !(style === "white_hat" && t.risk === "high"))
    .map((t) => {
      const { score, reasons } = scoreForContext(t, {
        text: input.desiredAction,
        appCategory: input.appCategory,
        phase: input.phase,
        style,
        playerTypes: input.playerTypes,
      });
      return { t, score, reasons };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map(({ t, score, reasons }) => ({
    id: t.id,
    name: t.name,
    primaryDrive: driveLabel(t.drives[0]!),
    hat: techniqueHat(t),
    risk: t.risk,
    score: Math.round(score * 10) / 10,
    reasons,
    howToApply: `${t.summary} For "${input.desiredAction}": ${t.implementation.rules[0] ?? t.whyItWorks}`,
    watchOut: t.pitfalls[0] ?? "",
  }));
}

export interface JourneyInput {
  appCategory: AppCategory;
  targetBehavior: string;
  playerTypes?: PlayerTypeId[];
  audienceMinors?: boolean;
  style?: Style;
}

export interface JourneyPhasePlan {
  phase: PhaseId;
  name: string;
  goal: string;
  endsWhen: string;
  drives: string[];
  techniques: { id: string; name: string; why: string }[];
  metrics: string[];
  avoid: string[];
}

export function designPlayerJourney(input: JourneyInput): { appCategory: string; targetBehavior: string; phases: JourneyPhasePlan[]; cautions: string[] } {
  const profile = getAppProfile(input.appCategory);
  const style = input.style ?? "balanced";
  const used = new Set<string>();
  const phases = PHASES.map((phase) => {
    const candidates = new Set<string>([...phase.techniques, ...profile.starterTechniques]);
    for (const pt of input.playerTypes ?? []) getPlayerType(pt).byPhase[phase.id].forEach((id) => candidates.add(id));
    const ranked = [...candidates]
      .map((id) => getTechnique(id))
      .filter((t): t is Technique => !!t && t.phases.includes(phase.id))
      .filter((t) => !(input.audienceMinors && excludedForMinors(t)))
      .filter((t) => !(style === "white_hat" && (t.risk === "high" || techniqueHat(t) === "black")))
      .map((t) => {
        const r = scoreForContext(t, {
          text: input.targetBehavior,
          appCategory: input.appCategory,
          phase: phase.id,
          style,
          playerTypes: input.playerTypes,
        });
        // Prefer variety across phases.
        return { t, score: r.score - (used.has(t.id) ? 3 : 0), reasons: r.reasons };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
    ranked.forEach((r) => used.add(r.t.id));

    const drives = [...phase.emphasisDrives]
      .sort((a, b) => {
        const ma = a === "sensation" ? 0 : profile.driveMix[a];
        const mb = b === "sensation" ? 0 : profile.driveMix[b];
        return mb - ma;
      })
      .slice(0, 3)
      .map((d) => driveLabel(d));

    return {
      phase: phase.id,
      name: phase.name,
      goal: phase.goal,
      endsWhen: phase.endsWhen,
      drives,
      techniques: ranked.map((r) => ({
        id: r.t.id,
        name: r.t.name,
        why: `${r.t.summary}${r.reasons.length ? ` (${r.reasons.slice(0, 2).join("; ")})` : ""}`,
      })),
      metrics: phase.metrics,
      avoid: phase.mistakes,
    };
  });
  return { appCategory: profile.name, targetBehavior: input.targetBehavior, phases, cautions: profile.cautions };
}

export function hatOfDrive(id: DriveId): string {
  return getDrive(id).hat;
}
