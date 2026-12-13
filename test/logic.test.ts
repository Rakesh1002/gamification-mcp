import { describe, expect, it } from "vitest";
import { getTechnique } from "../src/kb/techniques";
import { analyzeProfile } from "../src/logic/analyze";
import { strategyDashboard } from "../src/logic/dashboard";
import { ethicsReview } from "../src/logic/ethics";
import { designPlayerJourney, recommendTechniques } from "../src/logic/recommend";
import { searchTechniques, techniqueHat } from "../src/logic/search";
import { implementationSpec } from "../src/logic/spec";

describe("search", () => {
  it("finds streaks for a daily habit query", () => {
    const ids = searchTechniques({ query: "daily habit" }, 5).map((h) => h.technique.id);
    expect(ids).toContain("streaks");
  });
  it("applies filters", () => {
    const hits = searchTechniques({ hat: "white", phase: "onboarding" }, 50);
    expect(hits.length).toBeGreaterThan(3);
    hits.forEach((h) => {
      expect(techniqueHat(h.technique)).toBe("white");
      expect(h.technique.phases).toContain("onboarding");
    });
  });
});

describe("recommend", () => {
  it("ranks relevant techniques for a fitness habit and respects white_hat style", () => {
    const recs = recommendTechniques({ desiredAction: "log a workout every day", appCategory: "fitness", style: "white_hat", limit: 8 });
    expect(recs.length).toBeGreaterThan(3);
    recs.forEach((r) => expect(r.risk).not.toBe("high"));
    expect(recs.map((r) => r.id)).toContain("streaks");
  });
  it("recommends social, not scarcity, techniques for inviting a teammate", () => {
    const recs = recommendTechniques({ desiredAction: "invite a teammate to the workspace", appCategory: "b2b_saas", limit: 5 });
    const ids = recs.map((r) => r.id);
    expect(ids).toContain("group_quest");
    expect(ids).not.toContain("moats");
  });
  it("excludes risky Black Hat techniques for minors", () => {
    const recs = recommendTechniques({ desiredAction: "come back daily with surprise rewards", appCategory: "learning", audienceMinors: true, style: "any", limit: 20 });
    for (const r of recs) {
      const t = getTechnique(r.id)!;
      expect(t.risk).not.toBe("high");
      if (techniqueHat(t) === "black") expect(t.risk).toBe("low");
    }
  });
  it("plans all four phases with techniques", () => {
    const plan = designPlayerJourney({ appCategory: "learning", targetBehavior: "practice Spanish 10 minutes a day", playerTypes: ["achiever", "socializer"] });
    expect(plan.phases.map((p) => p.phase)).toEqual(["discovery", "onboarding", "scaffolding", "endgame"]);
    plan.phases.forEach((p) => expect(p.techniques.length).toBeGreaterThan(0));
  });
});

describe("analyze", () => {
  it("flags a Black Hat heavy profile", () => {
    const r = analyzeProfile({ cd1: 1, cd2: 3, cd3: 1, cd4: 4, cd5: 2, cd6: 9, cd7: 9, cd8: 9 });
    expect(r.totals.blackHatShare).toBeGreaterThan(0.45);
    expect(r.findings.some((f) => f.severity === "risk")).toBe(true);
    expect(r.svg.startsWith("<svg")).toBe(true);
  });
  it("praises a White Hat profile and suggests fixes for weak drives", () => {
    const r = analyzeProfile({ cd1: 8, cd2: 8, cd3: 7, cd4: 5, cd5: 2, cd6: 1, cd7: 2, cd8: 1 }, { appCategory: "learning" });
    expect(r.totals.whiteHatShare).toBeGreaterThan(0.5);
    expect(r.suggestions.length).toBeGreaterThan(0);
    expect(r.categoryComparison?.length).toBe(8);
  });
  it("handles all-zero scores", () => {
    const r = analyzeProfile({ cd1: 0, cd2: 0, cd3: 0, cd4: 0, cd5: 0, cd6: 0, cd7: 0, cd8: 0 });
    expect(r.totals.sum).toBe(0);
    expect(r.findings[0]?.severity).toBe("warn");
  });
});

describe("ethics", () => {
  it("rates paid random rewards for minors as high risk", () => {
    const r = ethicsReview({ techniqueIds: ["mystery_box", "streaks"], audienceMinors: true, realMoney: true });
    expect(r.overallRisk).toBe("high");
    expect(r.counterweights.length).toBeGreaterThan(0);
  });
  it("scans the design summary", () => {
    const r = ethicsReview({ designSummary: "Only 3 left! Spin the wheel for a discount. Auto-renew is on by default." });
    expect(r.overallRisk).toBe("high");
    expect(r.flags.length).toBeGreaterThanOrEqual(3);
  });
  it("returns none for a clean White Hat set", () => {
    const r = ethicsReview({ techniqueIds: ["progress_bar", "instant_feedback", "mentorship"] });
    expect(r.overallRisk).toBe("none");
  });
});

describe("dashboard & spec", () => {
  it("links desired actions to metrics and warns on missing links", () => {
    const d = strategyDashboard({
      product: "Lingo",
      appCategory: "learning",
      businessMetrics: ["weekly active learners", "lesson completion rate", "paid conversion"],
      users: [{ name: "Commuters", playerType: "achiever" }],
      desiredActions: [{ action: "complete a lesson" }, { action: "invite a friend" }],
    });
    expect(d.alignment[0]?.aligned).toBe(true);
    expect(d.warnings.some((w) => w.includes("invite a friend"))).toBe(true);
  });
  it("builds a combined spec and reports unknown ids", () => {
    const s = implementationSpec({ techniqueIds: ["streaks", "leaderboard", "nope"], desiredAction: "practice daily" });
    expect(s.techniques.map((t) => t.id)).toEqual(["streaks", "leaderboard"]);
    expect(s.unknownTechniqueIds).toEqual(["nope"]);
    expect(s.dataModel).toContain("interface Streak");
    expect(s.events.length).toBeGreaterThan(3);
  });
});
