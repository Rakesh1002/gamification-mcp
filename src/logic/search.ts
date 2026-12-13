import { getDrive } from "../kb/drives";
import { TECHNIQUES } from "../kb/techniques";
import type { AppCategory, DriveId, Hat, ManipulationRisk, PhaseId, PlayerTypeId, Technique } from "../kb/types";

const STOP = new Set(
  "a an and are as at be by for from get has have how i in into is it its me my of on or our so that the their them they this to up us we what when where which who why will with you your user users app want make more".split(
    " ",
  ),
);

export function stem(w: string): string {
  if (w.length > 5 && w.endsWith("ing")) return w.slice(0, -3);
  if (w.length > 4 && w.endsWith("ed")) return w.slice(0, -2);
  if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  return w;
}

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map(stem);
}

export function techniqueHat(t: Technique): Hat {
  return getDrive(t.drives[0]!).hat;
}

const RISK_ORDER: Record<ManipulationRisk, number> = { low: 0, medium: 1, high: 2 };
export function riskAtMost(t: Technique, max: ManipulationRisk): boolean {
  return RISK_ORDER[t.risk] <= RISK_ORDER[max];
}

interface Indexed {
  t: Technique;
  name: Set<string>;
  alias: Set<string>;
  tag: Set<string>;
  body: Set<string>;
  phraseText: string;
}

const INDEX: Indexed[] = TECHNIQUES.map((t) => ({
  t,
  name: new Set(tokenize(t.name + " " + t.id.replace(/_/g, " "))),
  alias: new Set(t.aliases.flatMap(tokenize)),
  tag: new Set(t.tags.flatMap(tokenize)),
  body: new Set(tokenize(`${t.summary} ${t.whyItWorks} ${t.examples.join(" ")}`)),
  phraseText: [t.name, ...t.aliases, ...t.tags].join(" | ").toLowerCase(),
}));

/** Relevance of free text to a technique, with the tokens that matched. */
export function textScore(t: Technique, text: string): { score: number; matched: string[] } {
  const idx = INDEX.find((i) => i.t.id === t.id)!;
  const tokens = [...new Set(tokenize(text))];
  let score = 0;
  const matched: string[] = [];
  for (const tok of tokens) {
    let s = 0;
    if (idx.name.has(tok)) s = Math.max(s, 5);
    if (idx.alias.has(tok)) s = Math.max(s, 4);
    if (idx.tag.has(tok)) s = Math.max(s, 3);
    if (idx.body.has(tok)) s = Math.max(s, 0.5);
    if (s > 0) {
      score += s;
      // Report only strong matches (name, alias, tag) as reasons; body text matches are weak signals.
      if (s >= 3) matched.push(tok);
    }
  }
  const phrase = text.trim().toLowerCase();
  if (phrase.length > 3 && idx.phraseText.includes(phrase)) score += 6;
  return { score, matched };
}

export interface TechniqueFilter {
  query?: string;
  drive?: DriveId;
  phase?: PhaseId;
  hat?: Hat;
  playerType?: PlayerTypeId;
  appCategory?: AppCategory;
  maxRisk?: ManipulationRisk;
}

export interface SearchHit {
  technique: Technique;
  score: number;
  matched: string[];
}

export function searchTechniques(filter: TechniqueFilter, limit = 10): SearchHit[] {
  const hits: SearchHit[] = [];
  for (const t of TECHNIQUES) {
    if (filter.drive && !t.drives.includes(filter.drive)) continue;
    if (filter.phase && !t.phases.includes(filter.phase)) continue;
    if (filter.hat && techniqueHat(t) !== filter.hat) continue;
    if (filter.playerType && !t.playerTypes.includes(filter.playerType)) continue;
    if (filter.appCategory && !t.fits.includes(filter.appCategory)) continue;
    if (filter.maxRisk && !riskAtMost(t, filter.maxRisk)) continue;
    let score = 1;
    let matched: string[] = [];
    if (filter.query && filter.query.trim()) {
      const r = textScore(t, filter.query);
      if (r.score === 0) continue;
      score = r.score;
      matched = r.matched;
    }
    if (filter.drive && t.drives[0] === filter.drive) score += 2;
    hits.push({ technique: t, score, matched });
  }
  hits.sort((a, b) => b.score - a.score || a.technique.name.localeCompare(b.technique.name));
  return hits.slice(0, Math.max(1, Math.min(limit, 50)));
}
