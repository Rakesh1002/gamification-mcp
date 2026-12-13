export const DRIVE_IDS = ["cd1", "cd2", "cd3", "cd4", "cd5", "cd6", "cd7", "cd8", "sensation"] as const;
export type DriveId = (typeof DRIVE_IDS)[number];
export const CORE_DRIVE_IDS = ["cd1", "cd2", "cd3", "cd4", "cd5", "cd6", "cd7", "cd8"] as const;
export type CoreDriveId = (typeof CORE_DRIVE_IDS)[number];

export type Hat = "white" | "black" | "neutral";
export type Brain = "left" | "right" | "center";

export const PHASE_IDS = ["discovery", "onboarding", "scaffolding", "endgame"] as const;
export type PhaseId = (typeof PHASE_IDS)[number];

export const PLAYER_TYPE_IDS = ["achiever", "explorer", "socializer", "killer"] as const;
export type PlayerTypeId = (typeof PLAYER_TYPE_IDS)[number];

export const APP_CATEGORIES = [
  "fitness",
  "learning",
  "productivity",
  "commerce",
  "community",
  "fintech",
  "health",
  "b2b_saas",
  "game",
] as const;
export type AppCategory = (typeof APP_CATEGORIES)[number];

/** How easily the technique slides into manipulation if misused. */
export type ManipulationRisk = "low" | "medium" | "high";

export interface CoreDrive {
  id: DriveId;
  number: number | null;
  name: string;
  short: string;
  aliases: string[];
  hat: Hat;
  brain: Brain;
  /** Where the drive sits on the octagon. */
  position: string;
  summary: string;
  /** What the drive feels like from the user's side. */
  feelsLike: string;
  psychology: string;
  useWhen: string[];
  risks: string[];
  designTips: string[];
  metrics: string[];
  /** Things that kill this drive in a product. */
  antiPatterns: string[];
}

export interface Implementation {
  /** TypeScript-style data model sketch. */
  dataModel: string;
  /** Analytics / domain events to emit. */
  events: string[];
  /** Server-side rules, guardrails and anti-abuse checks. */
  rules: string[];
}

export interface Technique {
  id: string;
  name: string;
  aliases: string[];
  /** Author's public "Game Technique #N" number, only where a public source confirms it. */
  gtNumber?: number;
  /** Primary drive first. */
  drives: DriveId[];
  phases: PhaseId[];
  playerTypes: PlayerTypeId[];
  summary: string;
  whyItWorks: string;
  implementation: Implementation;
  pitfalls: string[];
  examples: string[];
  fits: AppCategory[];
  tags: string[];
  risk: ManipulationRisk;
}

export interface Phase {
  id: PhaseId;
  name: string;
  order: number;
  goal: string;
  endsWhen: string;
  keyQuestions: string[];
  emphasisDrives: DriveId[];
  techniques: string[];
  mistakes: string[];
  metrics: string[];
}

export interface PlayerType {
  id: PlayerTypeId;
  name: string;
  suit: string;
  summary: string;
  drives: DriveId[];
  byPhase: Record<PhaseId, string[]>;
  cautions: string[];
}

export interface AppProfile {
  id: AppCategory;
  name: string;
  typicalDesiredActions: string[];
  /** Suggested emphasis per core drive, 0-10. */
  driveMix: Record<CoreDriveId, number>;
  starterTechniques: string[];
  cautions: string[];
}
