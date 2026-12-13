import { describe, expect, it } from "vitest";
import { APP_PROFILES } from "../src/kb/appProfiles";
import { DRIVES, resolveDrive } from "../src/kb/drives";
import { PHASES } from "../src/kb/phases";
import { PLAYER_TYPES } from "../src/kb/playerTypes";
import { getTechnique, resolveTechnique, TECHNIQUES } from "../src/kb/techniques";
import { APP_CATEGORIES, CORE_DRIVE_IDS, DRIVE_IDS, PHASE_IDS, PLAYER_TYPE_IDS } from "../src/kb/types";

describe("knowledge base integrity", () => {
  it("has the 8 core drives plus sensation, with the published hat/brain placement", () => {
    expect(DRIVES.map((d) => d.id)).toEqual([...DRIVE_IDS]);
    const hats = Object.fromEntries(DRIVES.map((d) => [d.id, d.hat]));
    expect(hats).toMatchObject({ cd1: "white", cd2: "white", cd3: "white", cd4: "neutral", cd5: "neutral", cd6: "black", cd7: "black", cd8: "black" });
    const brains = Object.fromEntries(DRIVES.map((d) => [d.id, d.brain]));
    expect(brains).toMatchObject({ cd1: "center", cd2: "left", cd4: "left", cd6: "left", cd3: "right", cd5: "right", cd7: "right", cd8: "center" });
  });

  it("technique ids are unique, snake_case, and reference valid drives/phases/player types/categories", () => {
    const ids = TECHNIQUES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of TECHNIQUES) {
      expect(t.id).toMatch(/^[a-z][a-z0-9_]*$/);
      expect(t.drives.length).toBeGreaterThan(0);
      t.drives.forEach((d) => expect(DRIVE_IDS).toContain(d));
      t.phases.forEach((p) => expect(PHASE_IDS).toContain(p));
      t.playerTypes.forEach((p) => expect(PLAYER_TYPE_IDS).toContain(p));
      t.fits.forEach((c) => expect(APP_CATEGORIES).toContain(c));
      expect(t.summary.length).toBeGreaterThan(20);
      expect(t.implementation.dataModel.length).toBeGreaterThan(10);
      expect(t.pitfalls.length).toBeGreaterThan(0);
    }
  });

  it("has a healthy catalog size and every core drive has primary techniques", () => {
    expect(TECHNIQUES.length).toBeGreaterThanOrEqual(60);
    for (const id of CORE_DRIVE_IDS) {
      expect(TECHNIQUES.filter((t) => t.drives[0] === id).length, id).toBeGreaterThanOrEqual(4);
    }
  });

  it("only uses technique numbers confirmed on the author's public site", () => {
    const numbered = Object.fromEntries(TECHNIQUES.filter((t) => t.gtNumber).map((t) => [t.id, t.gtNumber]));
    expect(numbered).toEqual({
      status_points: 1,
      achievement_symbols: 2,
      virtual_goods: 8,
      avatar: 13,
      boss_fight: 14,
      high_fives: 17,
      milestone_unlock: 19,
      appointment_dynamics: 21,
      sunk_cost_prison: 50,
    });
  });

  it("phases, player types and app profiles only reference known techniques", () => {
    for (const p of PHASES) p.techniques.forEach((id) => expect(getTechnique(id), `${p.id}:${id}`).toBeDefined());
    for (const pt of PLAYER_TYPES) Object.values(pt.byPhase).flat().forEach((id) => expect(getTechnique(id), `${pt.id}:${id}`).toBeDefined());
    for (const a of APP_PROFILES) {
      a.starterTechniques.forEach((id) => expect(getTechnique(id), `${a.id}:${id}`).toBeDefined());
      expect(Object.keys(a.driveMix).sort()).toEqual([...CORE_DRIVE_IDS].sort());
    }
    expect(APP_PROFILES.map((a) => a.id).sort()).toEqual([...APP_CATEGORIES].sort());
  });

  it("resolves drives and techniques by number, id, name and alias", () => {
    expect(resolveDrive("3")?.id).toBe("cd3");
    expect(resolveDrive("CD 8")?.id).toBe("cd8");
    expect(resolveDrive("Scarcity & Impatience")?.id).toBe("cd6");
    expect(resolveDrive("social")?.id).toBe("cd5");
    expect(resolveDrive("sensation")?.id).toBe("sensation");
    expect(resolveDrive("nonsense-drive")).toBeUndefined();
    expect(resolveTechnique("Boss Fight")?.id).toBe("boss_fight");
    expect(resolveTechnique("badges")?.id).toBe("achievement_symbols");
    expect(resolveTechnique("progress-bar")?.id).toBe("progress_bar");
  });
});
