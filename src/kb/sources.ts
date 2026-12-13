export const BOOK = {
  title: "Actionable Gamification: Beyond Points, Badges, and Leaderboards",
  author: "Yu-kai Chou",
  page: "https://yukaichou.com/gamification-book/",
};

export const SOURCES = [
  { label: "The book (author's page)", url: BOOK.page },
  {
    label: "Octalysis framework overview (author's site)",
    url: "https://yukaichou.com/gamification-examples/octalysis-complete-gamification-framework/",
  },
  {
    label: "The four experience phases (author's site)",
    url: "https://yukaichou.com/gamification-examples/gamification-4-experience-phases-of-a-game/",
  },
  {
    label: "Octalysis Strategy Dashboard (author's site)",
    url: "https://yukaichou.com/strategy-dashboard/octalysis-strategy-dashboard/",
  },
  {
    label: "Bartle's player types and the core drives (author's site)",
    url: "https://yukaichou.com/entrepreneurship/bartles-player-types-octalysis-core-drives/",
  },
  { label: "Bartle, R. (1996). Hearts, Clubs, Diamonds, Spades: Players Who Suit MUDs", url: "https://mud.co.uk/richard/hcds.htm" },
];

export const DISCLAIMER =
  "Unofficial. This server summarizes ideas from Yu-kai Chou's book \"Actionable Gamification\" and his Octalysis framework in its own words. " +
  "It is not affiliated with or endorsed by the author or The Octalysis Group and contains no text from the book. " +
  `For the full framework, case studies and the author's own explanations, read the book: ${BOOK.page}`;

export const SHORT_ATTRIBUTION =
  `Concepts: Yu-kai Chou, "Actionable Gamification" (${BOOK.page}). Unofficial summary, not affiliated with the author.`;

export function sourcesMarkdown(): string {
  return [
    "# Sources & attribution",
    "",
    DISCLAIMER,
    "",
    ...SOURCES.map((s) => `- ${s.label}: ${s.url}`),
    "",
    "Technique numbers (\"Game Technique #N\") are shown only where the author's public site confirms them.",
    "Drive mappings, app-category mixes, implementation recipes, scoring heuristics and ethics rules are this project's own design guidance.",
  ].join("\n");
}
