import { describe, expect, it } from "vitest";

import { cmPer360, convertToValorant, sensForEdpi } from "@/lib/sensitivity";
import { generateOnboarding } from "@/lib/settingsEngine";

describe("sensitivity math", () => {
  it("computes cm/360 with VALORANT yaw", () => {
    expect(cmPer360(800, 0.35)).toBeCloseTo(46.7, 1);
  });
  it("converts CS2 sensitivity", () => {
    expect(convertToValorant("CS2 / CS:GO", 1.2)).toBe(0.377);
    expect(convertToValorant("Unknown", 1)).toBeNull();
  });
  it("derives sens from eDPI", () => {
    expect(sensForEdpi(1600, 280)).toBe(0.175);
  });
});

describe("generateOnboarding", () => {
  it("gives a new player the default eDPI and an outlined crosshair first", () => {
    const r = generateOnboarding({ monitorHz: 144, dpi: 800, experience: "new" });
    expect(r.sensitivity.sens).toBe(0.35);
    expect(r.sensitivity.edpi).toBe(280);
    expect(r.graphics.id).toBe("balanced-144");
    expect(r.crosshairs[0].id).toBe("outlined-green");
    expect(r.frameTarget).toBe(288);
  });

  it("converts a veteran's sensitivity from another game", () => {
    const r = generateOnboarding({
      monitorHz: 240,
      dpi: 800,
      experience: "fps-veteran",
      previousGame: { game: "CS2 / CS:GO", sens: 1.2 },
    });
    expect(r.sensitivity.source).toBe("converted");
    expect(r.sensitivity.sens).toBe(0.377);
    expect(r.graphics.id).toBe("competitive-240");
  });

  it("picks the visual preset and a monitor note for 60Hz", () => {
    const r = generateOnboarding({ monitorHz: 60, dpi: 400, experience: "new" });
    expect(r.graphics.id).toBe("visual-60");
    expect(r.notes.length).toBeGreaterThanOrEqual(2);
  });
});
