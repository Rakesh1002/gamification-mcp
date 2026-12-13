import type { CoreDrive, DriveId } from "./types";

/**
 * The eight Core Drives (plus the hidden ninth, Sensation) of the Octalysis
 * framework, summarized in this project's own words. Names, numbering and the
 * White/Black Hat and Left/Right Brain placement follow the author's public
 * framework page (see sources.ts).
 */
export const DRIVES: CoreDrive[] = [
  {
    id: "cd1",
    number: 1,
    name: "Epic Meaning & Calling",
    short: "Meaning",
    aliases: ["epic meaning", "calling", "meaning", "purpose", "mission"],
    hat: "white",
    brain: "center",
    position: "top",
    summary:
      "People act because they believe they are part of something bigger than themselves, or that they were chosen to do it.",
    feelsLike: "\"This matters, and I am one of the people who makes it happen.\"",
    psychology:
      "Purpose and identity. Users will spend effort with no direct reward when the action expresses who they want to be or serves a cause they care about. It is the main reason people contribute to open projects, volunteer, or stay loyal to a brand they identify with.",
    useWhen: [
      "The product serves a real mission (learning, health, climate, open knowledge, a community).",
      "You need contributions that are hard to pay for (reviews, answers, moderation, content).",
      "Discovery and onboarding, to give a first reason to care before any points exist.",
    ],
    risks: [
      "Hollow or invented missions read as marketing and destroy trust.",
      "Weak at creating urgency on its own: people agree it matters but do it later.",
    ],
    designTips: [
      "Tell users what their action changes for someone else, in concrete numbers.",
      "Frame onboarding as joining a group with a purpose, not signing up for a tool.",
      "Give early users a sense of being chosen (founding member, beta pioneer) only when it is true.",
      "Pair with CD2 so users can see the cumulative impact of their contributions.",
    ],
    metrics: ["voluntary contribution rate", "referrals that mention the mission", "retention of contributors vs. consumers"],
    antiPatterns: ["mission statements with no visible impact", "treating users as a resource to be mined"],
  },
  {
    id: "cd2",
    number: 2,
    name: "Development & Accomplishment",
    short: "Accomplishment",
    aliases: ["accomplishment", "development", "progress", "mastery", "achievement"],
    hat: "white",
    brain: "left",
    position: "upper left",
    summary:
      "The internal drive to make progress, build skill, reach mastery and overcome challenges.",
    feelsLike: "\"I'm getting better at this, and I can prove it.\"",
    psychology:
      "Competence. Progress that is visible and earned feels good; progress that is handed out for nothing feels worthless. The challenge part is essential: a badge with no challenge behind it is not an accomplishment.",
    useWhen: [
      "There is a skill or body of work users can grow in.",
      "Onboarding, to give quick early wins that teach the core loop.",
      "You need to make long journeys feel finite (progress bars, levels, milestones).",
    ],
    risks: [
      "Points, badges and leaderboards (PBL) alone become a treadmill once the novelty fades.",
      "Rewards for trivial actions cheapen the whole system.",
    ],
    designTips: [
      "Make every unit of progress map to something the user actually did well.",
      "Show the next achievable goal, not only the distant final one.",
      "Increase challenge as skill grows; keep users in the zone between boredom and anxiety.",
      "Celebrate wins at the moment they happen (see High Fives).",
    ],
    metrics: ["activation (first win) rate", "level/milestone completion funnel", "time to competence"],
    antiPatterns: ["badges for logging in", "a single global leaderboard nobody new can climb"],
  },
  {
    id: "cd3",
    number: 3,
    name: "Empowerment of Creativity & Feedback",
    short: "Creativity",
    aliases: ["empowerment", "creativity", "feedback", "autonomy", "choice", "expression"],
    hat: "white",
    brain: "right",
    position: "upper right",
    summary:
      "Users are engaged by a creative process: trying combinations, making meaningful choices, and seeing the result of their choices.",
    feelsLike: "\"I can try my own strategy and see what happens.\"",
    psychology:
      "Autonomy plus fast feedback. When users can express themselves and see results, the activity keeps generating fresh content on its own, so the designer does not have to keep adding more. This is what makes chess or Lego evergreen.",
    useWhen: [
      "Your product is a tool for making something (documents, music, code, workouts, portfolios).",
      "Scaffolding and endgame, where repetition needs to stay interesting.",
      "You want engagement that does not depend on constantly shipping new content.",
    ],
    risks: [
      "Too many choices too early overwhelms beginners.",
      "Choices with no visible consequence feel fake.",
    ],
    designTips: [
      "Offer a few meaningful options with clear tradeoffs (Plant Picker).",
      "Close the loop quickly: show the effect of a choice within seconds.",
      "Unlock new tools and combinations as users progress (Milestone Unlock).",
      "Let advanced users create content or strategies for others.",
    ],
    metrics: ["share of users customizing or creating", "variety of strategies used", "long-term (90-day+) retention"],
    antiPatterns: ["one 'correct' path dressed up as choice", "slow or invisible feedback"],
  },
  {
    id: "cd4",
    number: 4,
    name: "Ownership & Possession",
    short: "Ownership",
    aliases: ["ownership", "possession", "collection", "virtual goods", "customization"],
    hat: "neutral",
    brain: "left",
    position: "left middle",
    summary:
      "Users are motivated because they feel they own something and want to improve, protect or grow it.",
    feelsLike: "\"This is mine, I built it, and I want more of it.\"",
    psychology:
      "Endowment and investment. The more time a user spends customizing or building something, the more they value it. Ownership also covers accumulating things: currency, collections, data about yourself.",
    useWhen: [
      "Users can build up an asset: a profile, a collection, a portfolio, a streak history, a configured workspace.",
      "Scaffolding, to give a reason to come back and grow what you own.",
    ],
    risks: [
      "Pure accumulation without meaning becomes hoarding and grinding.",
      "Lock-in that feels like hostage-taking (data you cannot export) breeds resentment.",
    ],
    designTips: [
      "Let users personalize early so the product feels like theirs (Avatar, Alfred Effect).",
      "Show the value of what they own growing over time (Monitor Attachment).",
      "Use collections with a visible 'missing piece' to drive completion (Collection Set).",
      "Always allow export; ownership should feel like pride, not a trap.",
    ],
    metrics: ["profile/workspace completion", "items collected per user", "return rate of users with customized assets"],
    antiPatterns: ["currencies with nothing worth buying", "holding user data hostage"],
  },
  {
    id: "cd5",
    number: 5,
    name: "Social Influence & Relatedness",
    short: "Social",
    aliases: ["social", "relatedness", "social influence", "community", "competition", "mentorship"],
    hat: "neutral",
    brain: "right",
    position: "right middle",
    summary:
      "Everything that motivates people because of other people: mentorship, acceptance, companionship, competition and envy.",
    feelsLike: "\"My friends are doing this, and I want them to see me do it too.\"",
    psychology:
      "Belonging and comparison. People mirror the norms of their group, want recognition from peers, and are drawn to what reminds them of people they care about. It can be warm (mentorship, teams) or harsh (envy, public ranking).",
    useWhen: [
      "Users have friends, teammates or peers on the platform, or could invite them.",
      "Endgame, where veterans stay for the community after the content runs out.",
      "Behavior change, where seeing peers do it makes it feel normal.",
    ],
    risks: [
      "Public comparison can demotivate everyone except the top few.",
      "Spammy invite mechanics burn users' social capital.",
    ],
    designTips: [
      "Prefer cooperative goals (Group Quest) and small peer groups over global rankings.",
      "Give veterans roles helping newcomers (Mentorship).",
      "Make it easy to share real achievements, not ads (Brag Buttons).",
      "Show what people like the user typically do (Conformity Anchor).",
    ],
    metrics: ["k-factor / invites accepted", "share of users in a team or group", "retention lift for socially connected users"],
    antiPatterns: ["auto-posting to users' social accounts", "leaderboards that shame the bottom half"],
  },
  {
    id: "cd6",
    number: 6,
    name: "Scarcity & Impatience",
    short: "Scarcity",
    aliases: ["scarcity", "impatience", "exclusivity", "limited", "waiting", "appointment"],
    hat: "black",
    brain: "left",
    position: "lower left",
    summary:
      "People want things because they cannot have them right now, or because few others can.",
    feelsLike: "\"I can't get it yet, so I keep thinking about it.\"",
    psychology:
      "Wanting increases with distance and limits. Making something rare, or making users wait for it, keeps it on their mind and brings them back at specific times. It is powerful and easy to abuse.",
    useWhen: [
      "You need users to return at a regular cadence (daily resets, appointments).",
      "Pacing content so users do not binge and burn out.",
      "Creating real exclusivity for real limits (capacity, invite-only beta).",
    ],
    risks: [
      "Fake scarcity ('only 2 left!') is a deceptive dark pattern and regulated in many markets.",
      "Excess waiting or paywalls push users away instead of pulling them back.",
    ],
    designTips: [
      "Use real limits and say why they exist.",
      "Show the reward clearly before it is reachable (Dangling) so the wait feels purposeful.",
      "Give a meaningful alternative to waiting, such as effort (Anchored Juxtaposition).",
      "Combine with White Hat drives so users do not feel squeezed.",
    ],
    metrics: ["return at scheduled times", "D1/D7 retention", "conversion to premium (watch for complaints)"],
    antiPatterns: ["fake countdowns", "energy systems tuned only to sell refills"],
  },
  {
    id: "cd7",
    number: 7,
    name: "Unpredictability & Curiosity",
    short: "Curiosity",
    aliases: ["unpredictability", "curiosity", "surprise", "random", "mystery", "variable reward"],
    hat: "black",
    brain: "right",
    position: "lower right",
    summary:
      "Users stay engaged because they do not know what will happen next and want to find out.",
    feelsLike: "\"What's behind that? Let me try one more time.\"",
    psychology:
      "Variable rewards and the information gap. The brain pays extra attention to the unexpected, so surprise and mystery hold attention strongly. It is the drive behind novels, gambling and checking your feed.",
    useWhen: [
      "Discovery, to spark the first click.",
      "Keeping repeated actions fresh (surprise rewards, hidden content, Easter eggs).",
    ],
    risks: [
      "Paid random rewards (loot boxes) are gambling-like and regulated in several countries.",
      "Variable rewards can drive compulsive checking that users later regret.",
    ],
    designTips: [
      "Surprise and delight with free rewards; avoid selling randomness.",
      "Hide discoverable content for curious users (Easter Eggs) instead of random payouts.",
      "Use curiosity to pull users into learning the product (teasers, locked previews).",
      "Disclose odds whenever rewards are random.",
    ],
    metrics: ["exploration depth (features discovered)", "session starts per day", "regret signals (uninstalls after binge, complaints)"],
    antiPatterns: ["paid loot boxes", "infinite feeds with no stopping point"],
  },
  {
    id: "cd8",
    number: 8,
    name: "Loss & Avoidance",
    short: "Loss",
    aliases: ["loss", "avoidance", "loss aversion", "fomo", "fear of missing out", "streak loss"],
    hat: "black",
    brain: "center",
    position: "bottom",
    summary:
      "People act to avoid losing something they have, or to avoid something bad happening.",
    feelsLike: "\"If I stop now, I lose everything I put in.\"",
    psychology:
      "Loss aversion: losing something hurts more than gaining the same thing feels good. Threats of loss produce fast action but also stress, and users who stay only from fear leave as soon as they can.",
    useWhen: [
      "Protecting a valuable habit from a one-day lapse (streaks with grace).",
      "Warning about real consequences (data expiry, missed deadlines).",
    ],
    risks: [
      "Users who stay only out of fear churn the moment the fear goes away, and resent you.",
      "Shaming mechanics (public failure) harm vulnerable users.",
    ],
    designTips: [
      "Make losses recoverable (streak freezes, grace periods, restore options).",
      "Warn early and honestly; never invent consequences.",
      "Balance with CD1-CD3 so there is a positive reason to stay too.",
      "Avoid public displays of failure.",
    ],
    metrics: ["reactivation after warning", "streak recoveries vs. abandonments", "churn after a loss event"],
    antiPatterns: ["deleting progress to punish absence", "guilt-trip notifications"],
  },
  {
    id: "sensation",
    number: null,
    name: "Sensation",
    short: "Sensation",
    aliases: ["sensation", "juice", "feel", "haptics", "sound", "aesthetics", "physical pleasure"],
    hat: "neutral",
    brain: "center",
    position: "hidden ninth drive (not on the octagon)",
    summary:
      "The physical, sensory pleasure of an experience: how it looks, sounds and feels to use.",
    feelsLike: "\"That just feels good to tap.\"",
    psychology:
      "Sensory reward. The author mentions Sensation as a hidden ninth drive outside the octagon. Satisfying animation, sound and haptics amplify the other drives but rarely sustain engagement alone.",
    useWhen: [
      "Rewarding moments (completion, level-up) that should feel special.",
      "Core interactions repeated many times a day.",
    ],
    risks: ["Excess effects become noise and slow the product down.", "Accessibility issues (motion, sound) if not optional."],
    designTips: [
      "Add 'juice' to the moment of accomplishment, not to every click.",
      "Respect reduced-motion and mute settings.",
    ],
    metrics: ["completion-moment satisfaction (surveys)", "core action frequency"],
    antiPatterns: ["effects that block the user", "ignoring accessibility settings"],
  },
];

const DRIVE_BY_ID = new Map(DRIVES.map((d) => [d.id, d]));

export function getDrive(id: DriveId): CoreDrive {
  const d = DRIVE_BY_ID.get(id);
  if (!d) throw new Error(`Unknown drive ${id}`);
  return d;
}

/** Accepts "cd3", "3", "CD 3", "core drive 3", a name or an alias. */
export function resolveDrive(input: string): CoreDrive | undefined {
  const raw = input.trim().toLowerCase();
  const num = raw.match(/^(?:cd|core\s*drive)?\s*#?\s*([1-8])$/);
  if (num) return DRIVE_BY_ID.get(`cd${num[1]}` as DriveId);
  if (DRIVE_BY_ID.has(raw as DriveId)) return DRIVE_BY_ID.get(raw as DriveId);
  const norm = raw.replace(/&/g, "and").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  for (const d of DRIVES) {
    const names = [d.name, d.short, ...d.aliases].map((n) =>
      n.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim(),
    );
    if (names.includes(norm)) return d;
  }
  for (const d of DRIVES) {
    if (d.name.toLowerCase().includes(raw) || d.aliases.some((a) => a.includes(raw) || raw.includes(a))) return d;
  }
  return undefined;
}

export function driveLabel(id: DriveId): string {
  const d = getDrive(id);
  return d.number ? `CD${d.number} ${d.name}` : d.name;
}
