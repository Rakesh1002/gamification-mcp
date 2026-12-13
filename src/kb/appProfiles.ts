import type { AppCategory, AppProfile } from "./types";

/** Starting points per app category. Drive mixes are this project's design suggestions (0-10). */
export const APP_PROFILES: AppProfile[] = [
  {
    id: "fitness",
    name: "Fitness & sport",
    typicalDesiredActions: ["log a workout", "complete a training plan week", "join a challenge", "invite a training partner"],
    driveMix: { cd1: 5, cd2: 9, cd3: 6, cd4: 6, cd5: 8, cd6: 3, cd7: 4, cd8: 4 },
    starterTechniques: ["streaks", "monitor_attachment", "group_quest", "social_prod", "levels", "plant_picker"],
    cautions: ["Never reward overtraining; cap daily rewards.", "Leaderboards can push injured or unwell users; offer personal-best modes."],
  },
  {
    id: "learning",
    name: "Learning & education",
    typicalDesiredActions: ["complete a lesson", "practice daily", "pass an assessment", "help a classmate"],
    driveMix: { cd1: 7, cd2: 9, cd3: 7, cd4: 5, cd5: 6, cd6: 3, cd7: 5, cd8: 3 },
    starterTechniques: ["higher_meaning", "quest_list", "instant_feedback", "boss_fight", "streaks", "milestone_unlock", "leaderboard"],
    cautions: [
      "Reward learning outcomes, not time spent or taps.",
      "Many learners are minors: avoid loss/urgency mechanics and anything random-for-money.",
    ],
  },
  {
    id: "productivity",
    name: "Productivity & tools",
    typicalDesiredActions: ["complete tasks", "set up a workspace", "use a key feature weekly", "invite a teammate"],
    driveMix: { cd1: 4, cd2: 8, cd3: 8, cd4: 7, cd5: 4, cd6: 2, cd7: 3, cd8: 2 },
    starterTechniques: ["progress_bar", "glowing_choice", "build_from_scratch", "high_fives", "sensory_juice", "real_time_control"],
    cautions: ["Keep it subtle; adults at work dislike childish game layers.", "Never gamify in ways that slow down the real work."],
  },
  {
    id: "commerce",
    name: "Commerce & loyalty",
    typicalDesiredActions: ["make a first purchase", "return to buy again", "write a review", "refer a friend"],
    driveMix: { cd1: 3, cd2: 6, cd3: 4, cd4: 8, cd5: 6, cd6: 5, cd7: 5, cd8: 4 },
    starterTechniques: ["fixed_action_rewards", "levels", "exchangeable_points", "sudden_rewards", "brag_buttons", "dangling"],
    cautions: [
      "False scarcity and fake countdowns are deceptive practices that consumer-protection regulators act on.",
      "Prize draws and spin-to-win mechanics need legal review.",
    ],
  },
  {
    id: "community",
    name: "Community & UGC",
    typicalDesiredActions: ["post or answer", "give feedback", "moderate", "welcome a newcomer"],
    driveMix: { cd1: 8, cd2: 7, cd3: 7, cd4: 5, cd5: 9, cd6: 3, cd7: 4, cd8: 2 },
    starterTechniques: ["status_points", "crowning", "mentorship", "water_cooler", "elitism", "achievement_symbols"],
    cautions: ["Reputation systems must reward quality (peer votes), not volume.", "Plan moderation before growth."],
  },
  {
    id: "fintech",
    name: "Personal finance",
    typicalDesiredActions: ["set a savings goal", "save regularly", "review spending", "complete financial education"],
    driveMix: { cd1: 6, cd2: 8, cd3: 5, cd4: 8, cd5: 3, cd6: 2, cd7: 2, cd8: 4 },
    starterTechniques: ["higher_meaning", "progress_bar", "monitor_attachment", "status_quo_sloth", "high_fives"],
    cautions: [
      "Never gamify trading frequency or risky financial decisions; regulators scrutinize gamified investing.",
      "No random rewards tied to money movement.",
      "Keep financial status private by default.",
    ],
  },
  {
    id: "health",
    name: "Health & wellbeing",
    typicalDesiredActions: ["take medication on time", "log symptoms", "complete a therapy exercise", "attend appointments"],
    driveMix: { cd1: 7, cd2: 7, cd3: 5, cd4: 5, cd5: 6, cd6: 2, cd7: 3, cd8: 2 },
    starterTechniques: ["higher_meaning", "streaks", "monitor_attachment", "mentorship", "progress_bar", "high_fives"],
    cautions: [
      "Avoid shame, public comparison and loss mechanics with vulnerable users.",
      "Streaks need generous grace (illness is the reason people miss days).",
      "Health data must stay private.",
    ],
  },
  {
    id: "b2b_saas",
    name: "B2B SaaS",
    typicalDesiredActions: ["complete setup", "invite the team", "adopt a key feature", "integrate another tool"],
    driveMix: { cd1: 5, cd2: 8, cd3: 7, cd4: 7, cd5: 6, cd6: 2, cd7: 3, cd8: 3 },
    starterTechniques: ["quest_list", "progress_bar", "glowing_choice", "step_by_step_overlay", "milestone_unlock", "group_quest"],
    cautions: ["Gamify adoption and mastery, not surveillance of employees.", "Leaderboards of individual employees can feel like monitoring."],
  },
  {
    id: "game",
    name: "Games",
    typicalDesiredActions: ["finish the tutorial", "play daily", "join a guild", "make a first purchase", "create content"],
    driveMix: { cd1: 7, cd2: 8, cd3: 9, cd4: 7, cd5: 7, cd6: 5, cd7: 7, cd8: 5 },
    starterTechniques: ["narrative", "beginners_luck", "boss_fight", "milestone_unlock", "group_quest", "collection_set", "evergreen_mechanics"],
    cautions: [
      "Paid random rewards (loot boxes) are regulated or banned in several countries; disclose odds, never target minors.",
      "Design for fun first; monetization tuned against players erodes trust.",
    ],
  },
];

const BY_ID = new Map(APP_PROFILES.map((a) => [a.id, a]));
export function getAppProfile(id: AppCategory): AppProfile {
  const p = BY_ID.get(id);
  if (!p) throw new Error(`Unknown app category ${id}`);
  return p;
}
