import type { PlayerType, PlayerTypeId } from "./types";

/**
 * Bartle's four player types (Richard Bartle, 1996), with the core drives the
 * author's public article associates with each. Technique picks per phase are
 * this project's suggestions.
 */
export const PLAYER_TYPES: PlayerType[] = [
  {
    id: "achiever",
    name: "Achiever",
    suit: "Diamonds",
    summary: "Wants to make progress, reach goals, and accumulate status and possessions.",
    drives: ["cd2", "cd4", "cd6", "cd3", "cd8"],
    byPhase: {
      discovery: ["dangling", "free_lunch"],
      onboarding: ["progress_bar", "quest_list", "beginners_luck"],
      scaffolding: ["levels", "streaks", "collection_set", "status_points"],
      endgame: ["boss_fight", "trophy_shelves", "elitism"],
    },
    cautions: ["Tends to grind; watch for burnout and point inflation."],
  },
  {
    id: "explorer",
    name: "Explorer",
    suit: "Spades",
    summary: "Wants to discover how things work, find hidden content and try new strategies.",
    drives: ["cd7", "cd3"],
    byPhase: {
      discovery: ["narrative", "dangling"],
      onboarding: ["plant_picker", "real_time_control"],
      scaffolding: ["milestone_unlock", "easter_eggs", "chain_combos"],
      endgame: ["evergreen_mechanics", "blank_fills"],
    },
    cautions: ["Gets bored by repetitive grinding; needs new things to find."],
  },
  {
    id: "socializer",
    name: "Socializer",
    suit: "Hearts",
    summary: "Wants to connect, collaborate and belong.",
    drives: ["cd5"],
    byPhase: {
      discovery: ["brag_buttons", "conformity_anchor"],
      onboarding: ["mentorship", "avatar"],
      scaffolding: ["group_quest", "social_treasure", "social_prod"],
      endgame: ["water_cooler", "mentorship", "elitism"],
    },
    cautions: ["Needs a living community; an empty social feature hurts more than none."],
  },
  {
    id: "killer",
    name: "Killer",
    suit: "Clubs",
    summary: "Wants to compete, win and impose their skill on others.",
    drives: ["cd2", "cd5", "cd8"],
    byPhase: {
      discovery: ["moats"],
      onboarding: ["status_points"],
      scaffolding: ["leaderboard", "boss_fight", "countdown_timer"],
      endgame: ["leaderboard", "crowning", "progress_loss"],
    },
    cautions: ["Can drive away others; protect newcomers from veterans (matchmaking, leagues)."],
  },
];

const BY_ID = new Map(PLAYER_TYPES.map((p) => [p.id, p]));
export function getPlayerType(id: PlayerTypeId): PlayerType {
  const p = BY_ID.get(id);
  if (!p) throw new Error(`Unknown player type ${id}`);
  return p;
}
