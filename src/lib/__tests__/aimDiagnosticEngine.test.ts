import { describe, expect, it } from "vitest";

import { weaknessProfiles } from "@/data/aimRoutines";
import { formatAimDiagnosisText, runAimDiagnosis, type AimDiagnosisInput } from "@/lib/aimDiagnosticEngine";

const base: AimDiagnosisInput = {
  rank: "silver",
  weapon: "vandal",
  primaryWeakness: "first-shot-miss",
  minutes: 10,
  tendency: "unsure",
};

describe("runAimDiagnosis", () => {
  it("every routine adds up to exactly the chosen minutes", () => {
    for (const w of weaknessProfiles) {
      for (const minutes of [5, 10, 15] as const) {
        const r = runAimDiagnosis({ ...base, primaryWeakness: w.id, minutes });
        expect(r.routine.totalSec, `${w.id} ${minutes}`).toBe(minutes * 60);
      }
    }
  });

  it("lowers sensitivity with concrete numbers for first-shot misses + overaim", () => {
    const r = runAimDiagnosis({ ...base, tendency: "over", currentDpi: 800, currentSens: 0.4 });
    expect(r.sensitivity.direction).toBe("down");
    expect(r.sensitivity.current?.edpi).toBe(320);
    expect(r.sensitivity.suggested?.edpi).toBe(288);
    expect(r.sensitivity.suggested?.sens).toBe(0.36);
  });

  it("raises sensitivity for a 'keep' profile when the user undershoots", () => {
    const r = runAimDiagnosis({ ...base, primaryWeakness: "spray-control", tendency: "under" });
    expect(r.sensitivity.direction).toBe("up");
    expect(r.sensitivity.changePercent).toBe(10);
  });

  it("keeps sensitivity when the profile says lower but the user undershoots", () => {
    const r = runAimDiagnosis({ ...base, primaryWeakness: "panic-overaim", tendency: "under" });
    expect(r.sensitivity.direction).toBe("keep");
    expect(r.sensitivity.suggested).toBeUndefined();
  });

  it("adds weapon-specific and rank-specific context", () => {
    const r = runAimDiagnosis({ ...base, weapon: "operator", primaryWeakness: "tracking-shake" });
    expect(r.contextTips[0]).toContain("오퍼레이터");
    expect(r.contextTips.some((t) => t.includes("기본기"))).toBe(true); // silver
  });

  it("ignores a secondary weakness equal to the primary", () => {
    const r = runAimDiagnosis({ ...base, secondaryWeakness: "first-shot-miss" });
    expect(r.secondary).toBeUndefined();
  });

  it("formats a shareable text summary", () => {
    const text = formatAimDiagnosisText(runAimDiagnosis({ ...base, secondaryWeakness: "low-crosshair" }));
    expect(text).toContain("초탄 빗나감");
    expect(text).toContain("보조: 크로스헤어 배치 낮음");
    expect(text).toContain("10분");
  });
});
