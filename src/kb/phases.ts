import type { Phase, PhaseId } from "./types";

/** The four experience phases ("Level 2" of the framework), in this project's words. */
export const PHASES: Phase[] = [
  {
    id: "discovery",
    name: "Discovery",
    order: 1,
    goal: "Give people a reason to try the product for the first time.",
    endsWhen: "The person decides to start using it (sign-up, first open, first visit).",
    keyQuestions: [
      "Why would someone care enough to try this today?",
      "What curiosity or meaning hook is in the first message they see?",
      "How do trusted people (friends, peers) bring others in?",
    ],
    emphasisDrives: ["cd7", "cd1", "cd5", "cd3"],
    techniques: ["narrative", "humanity_hero", "dangling", "brag_buttons", "conformity_anchor", "free_lunch", "moats"],
    mistakes: [
      "Leading with points and badges, which mean nothing to someone who has not started.",
      "Promising an experience onboarding cannot deliver.",
    ],
    metrics: ["landing to signup conversion", "invite acceptance rate", "share-driven installs"],
  },
  {
    id: "onboarding",
    name: "Onboarding",
    order: 2,
    goal: "Teach the rules and the core loop, and give a real first win.",
    endsWhen: "The user can play on their own: they understand the main actions and have succeeded at least once.",
    keyQuestions: [
      "What is the single core action, and how fast can a new user do it successfully?",
      "What does the user need to learn now, and what can wait?",
      "How do we make the user feel smart and capable in the first session?",
    ],
    emphasisDrives: ["cd2", "cd1", "cd3"],
    techniques: [
      "step_by_step_overlay",
      "glowing_choice",
      "beginners_luck",
      "progress_bar",
      "quest_list",
      "high_fives",
      "avatar",
      "plant_picker",
    ],
    mistakes: [
      "Explaining every feature instead of letting users do one thing.",
      "Making the first task too hard (or so easy it is meaningless).",
      "Using Black Hat urgency before the user cares about anything.",
    ],
    metrics: ["activation rate (first core action)", "time to first win", "tutorial completion", "D1 retention"],
  },
  {
    id: "scaffolding",
    name: "Scaffolding",
    order: 3,
    goal: "Turn repeated use into a satisfying habit toward meaningful goals.",
    endsWhen: "The user has experienced everything the regular loop offers at least once.",
    keyQuestions: [
      "Why come back tomorrow, and why next week?",
      "How does repetition stay interesting (choice, variety, social)?",
      "How does the user see their growth?",
    ],
    emphasisDrives: ["cd2", "cd3", "cd4", "cd5", "cd6", "cd7"],
    techniques: [
      "streaks",
      "levels",
      "appointment_dynamics",
      "milestone_unlock",
      "group_quest",
      "collection_set",
      "boosters",
      "monitor_attachment",
      "sudden_rewards",
    ],
    mistakes: [
      "Relying only on points as the loop gets repetitive.",
      "Pushing urgency so hard users burn out.",
      "No social layer, so the experience feels lonely.",
    ],
    metrics: ["D7/D30 retention", "core actions per active user per week", "habit formation (weeks with N+ active days)"],
  },
  {
    id: "endgame",
    name: "Endgame",
    order: 4,
    goal: "Keep veterans engaged and turn them into contributors and ambassadors.",
    endsWhen: "Ideally never: veterans stay because of status, community, creation and meaning.",
    keyQuestions: [
      "What do users do after they have 'finished'?",
      "How can veterans help newcomers, create content, or lead?",
      "What status or responsibility can they earn that is meaningful?",
    ],
    emphasisDrives: ["cd1", "cd3", "cd5", "cd8"],
    techniques: [
      "mentorship",
      "evergreen_mechanics",
      "blank_fills",
      "elitism",
      "water_cooler",
      "crowning",
      "trophy_shelves",
      "boss_fight",
    ],
    mistakes: [
      "No endgame at all: veterans leave when content runs out.",
      "Keeping veterans only through sunk cost and loss aversion.",
    ],
    metrics: ["90-day+ retention", "share of content created by veterans", "mentor participation", "NPS of tenured users"],
  },
];

const BY_ID = new Map(PHASES.map((p) => [p.id, p]));
export function getPhase(id: PhaseId): Phase {
  const p = BY_ID.get(id);
  if (!p) throw new Error(`Unknown phase ${id}`);
  return p;
}
