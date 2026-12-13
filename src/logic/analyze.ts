import { getAppProfile } from "../kb/appProfiles";
import { driveLabel, getDrive } from "../kb/drives";
import { TECHNIQUES } from "../kb/techniques";
import { CORE_DRIVE_IDS, type AppCategory, type CoreDriveId } from "../kb/types";
import { octagonSvg } from "./octagon";
import { techniqueHat } from "./search";

export type DriveScores = Record<CoreDriveId, number>;

export const SCORING_RUBRIC =
  "Score each Core Drive 0-10 for how strongly the product motivates users through it: " +
  "0 = absent; 2-3 = present but weak or cosmetic; 5 = a noticeable reason people use it; " +
  "7-8 = a major reason people come back; 10 = the defining reason users engage. " +
  "Score what users actually feel, not which features exist.";

export interface Finding {
  severity: "info" | "warn" | "risk";
  message: string;
}

export interface ProfileAnalysis {
  scores: DriveScores;
  totals: {
    sum: number;
    whiteHat: number;
    blackHat: number;
    neutral: number;
    whiteHatShare: number;
    blackHatShare: number;
    leftBrain: number;
    rightBrain: number;
    leftRightRatio: number | null;
    balance: number;
  };
  strongest: string[];
  weakest: string[];
  character: string;
  findings: Finding[];
  categoryComparison?: { drive: string; target: number; actual: number; gap: number }[];
  suggestions: { drive: string; techniques: { id: string; name: string; summary: string }[] }[];
  svg: string;
}

const round = (n: number, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

function describeCharacter(sorted: CoreDriveId[], s: DriveScores): string {
  const top = sorted.filter((id) => s[id] >= 6).slice(0, 2);
  if (top.length === 0) return "Low-motivation design: no drive is a strong reason to engage yet.";
  const names = top.map((id) => getDrive(id).short.toLowerCase());
  const hats = top.map((id) => getDrive(id).hat);
  const tone = hats.every((h) => h === "white")
    ? "users likely feel good and in control"
    : hats.every((h) => h === "black")
      ? "users likely feel urgency or pressure; strong short-term pull, weaker long-term goodwill"
      : "a mix of feel-good and pressure motivation";
  return `Mainly driven by ${names.join(" and ")}: ${tone}.`;
}

export function analyzeProfile(
  scores: DriveScores,
  opts: { appCategory?: AppCategory; audienceMinors?: boolean } = {},
): ProfileAnalysis {
  const s = Object.fromEntries(CORE_DRIVE_IDS.map((id) => [id, Math.max(0, Math.min(10, Math.round(scores[id] ?? 0)))])) as DriveScores;
  const sum = CORE_DRIVE_IDS.reduce((a, id) => a + s[id], 0);
  const whiteHat = s.cd1 + s.cd2 + s.cd3;
  const blackHat = s.cd6 + s.cd7 + s.cd8;
  const neutral = s.cd4 + s.cd5;
  const leftBrain = s.cd2 + s.cd4 + s.cd6;
  const rightBrain = s.cd3 + s.cd5 + s.cd7;
  const mean = sum / 8;
  const sd = Math.sqrt(CORE_DRIVE_IDS.reduce((a, id) => a + (s[id] - mean) ** 2, 0) / 8);
  const balance = mean === 0 ? 0 : Math.max(0, Math.min(1, 1 - sd / mean));
  const whiteShare = sum ? whiteHat / sum : 0;
  const blackShare = sum ? blackHat / sum : 0;
  const lr = rightBrain === 0 ? null : leftBrain / rightBrain;

  const sorted = [...CORE_DRIVE_IDS].sort((a, b) => s[b] - s[a]);
  const strongest = sorted.filter((id) => s[id] >= 6).slice(0, 3);
  const weakest = [...CORE_DRIVE_IDS].sort((a, b) => s[a] - s[b]).filter((id) => s[id] <= 3).slice(0, 3);

  const findings: Finding[] = [];
  if (sum === 0) {
    findings.push({ severity: "warn", message: "All scores are zero: nothing currently motivates users. Start by picking 2-3 drives that fit the product." });
  } else {
    if (mean < 3) findings.push({ severity: "warn", message: "Overall motivation is weak. Strengthen two or three drives deeply rather than adding a little of everything." });
    if (blackShare > 0.45)
      findings.push({
        severity: "risk",
        message: `Black Hat heavy (${Math.round(blackShare * 100)}% of motivation from scarcity, unpredictability and loss). Expect strong short-term activity, but also stress, burnout and churn once users can leave. Add White Hat reasons to stay.`,
      });
    else if (whiteShare < 0.3)
      findings.push({
        severity: "warn",
        message: `Little White Hat motivation (${Math.round(whiteShare * 100)}%). Users may not feel good or in control while using the product. Strengthen meaning (CD1), accomplishment (CD2) or creativity (CD3).`,
      });
    if (whiteShare >= 0.55 && blackHat <= 6)
      findings.push({
        severity: "info",
        message: "Strongly White Hat: users likely enjoy it, but may lack a reason to act *now*. A light, honest touch of CD6 (appointments, real limits) can help consistency.",
      });
    if (lr !== null && lr > 1.5)
      findings.push({
        severity: "warn",
        message: `Extrinsic-heavy (left brain ${leftBrain} vs right brain ${rightBrain}). Motivation built on rewards and possessions tends to collapse when rewards stop or lose novelty. Add intrinsic drives: creativity (CD3), social (CD5), curiosity (CD7).`,
      });
    if (lr !== null && lr < 0.67)
      findings.push({
        severity: "info",
        message: "Intrinsic-heavy: good for long-term engagement, but users may lack clear goals and visible progress. Consider CD2 goals and progress feedback.",
      });
    if (s.cd2 >= 7 && s.cd3 <= 3)
      findings.push({ severity: "warn", message: "Points treadmill: lots of accomplishment but little choice or creativity. Repetition will become boring; add meaningful choices and unlocks." });
    if (s.cd8 >= 7 && s.cd1 <= 3)
      findings.push({ severity: "risk", message: "Users may stay out of fear of loss with no deeper reason. That breeds resentment; give them meaning and make losses recoverable." });
    if (s.cd6 + s.cd8 >= 14 && s.cd1 + s.cd3 <= 6)
      findings.push({ severity: "risk", message: "Pressure without purpose: high scarcity and loss with low meaning and autonomy is a classic dark-pattern profile. Run ethics_review." });
    if (s.cd5 <= 2) findings.push({ severity: "info", message: "Almost no social motivation. Endgame retention usually depends on community; consider cooperative or mentorship features." });
    if (s.cd1 <= 2) findings.push({ severity: "info", message: "Little epic meaning. Discovery and onboarding will lack a reason to care; explain what the user's actions mean or achieve." });
    if (opts.audienceMinors && (s.cd7 >= 6 || s.cd8 >= 6 || s.cd6 >= 6))
      findings.push({ severity: "risk", message: "Audience includes minors and the design leans on Black Hat drives. Reduce urgency, loss and randomness; never pair randomness with money." });
  }

  let categoryComparison: ProfileAnalysis["categoryComparison"];
  if (opts.appCategory) {
    const profile = getAppProfile(opts.appCategory);
    categoryComparison = CORE_DRIVE_IDS.map((id) => ({
      drive: driveLabel(id),
      target: profile.driveMix[id],
      actual: s[id],
      gap: profile.driveMix[id] - s[id],
    }));
    const under = categoryComparison.filter((c) => c.gap >= 4).map((c) => c.drive);
    const over = CORE_DRIVE_IDS.filter((id) => getDrive(id).hat === "black" && s[id] - profile.driveMix[id] >= 4).map(driveLabel);
    if (under.length)
      findings.push({ severity: "info", message: `Compared with a typical ${profile.name.toLowerCase()} mix, under-used: ${under.join(", ")}.` });
    if (over.length)
      findings.push({ severity: "warn", message: `More Black Hat than a typical ${profile.name.toLowerCase()} product needs: ${over.join(", ")}.` });
  }

  const targetDrives = weakest.length
    ? weakest
    : opts.appCategory && categoryComparison
      ? CORE_DRIVE_IDS.filter((_, i) => categoryComparison![i]!.gap >= 2).slice(0, 3)
      : [];
  const suggestions = targetDrives.map((id) => {
    const techniques = TECHNIQUES.filter((t) => t.drives[0] === id)
      // Suggest only low-risk techniques, plus medium-risk ones that are not Black Hat.
      .filter((t) => t.risk === "low" || (t.risk === "medium" && techniqueHat(t) !== "black"))
      .sort((a, b) => {
        const fa = opts.appCategory && a.fits.includes(opts.appCategory) ? 1 : 0;
        const fb = opts.appCategory && b.fits.includes(opts.appCategory) ? 1 : 0;
        const ra = a.risk === "low" ? 1 : 0;
        const rb = b.risk === "low" ? 1 : 0;
        return fb - fa || rb - ra;
      })
      .slice(0, 3)
      .map((t) => ({ id: t.id, name: t.name, summary: t.summary }));
    return { drive: driveLabel(id), techniques };
  });

  return {
    scores: s,
    totals: {
      sum,
      whiteHat,
      blackHat,
      neutral,
      whiteHatShare: round(whiteShare),
      blackHatShare: round(blackShare),
      leftBrain,
      rightBrain,
      leftRightRatio: lr === null ? null : round(lr),
      balance: round(balance),
    },
    strongest: strongest.map(driveLabel),
    weakest: weakest.map(driveLabel),
    character: describeCharacter(sorted, s),
    findings,
    categoryComparison,
    suggestions,
    svg: octagonSvg(s),
  };
}
