import { describe, expect, it } from "vitest";

import { formatPcDiagnosisText, runPcDiagnosis, type PcDiagnosisInput } from "@/lib/pcDiagnosticEngine";

const base: PcDiagnosisInput = {
  cpuId: "r5-3600",
  gpuId: "rtx-3060",
  ramId: "16-dual",
  monitorHz: 144,
  symptoms: ["fps-drop-fight"],
};

describe("runPcDiagnosis", () => {
  it("flags a CPU bottleneck for an older CPU with a mid GPU (classic VALORANT case)", () => {
    const r = runPcDiagnosis(base);
    expect(r.bottleneck.type).toBe("cpu");
    expect(r.bottleneck.severity).toBe("warning"); // avg ok, fights dip below 144
    expect(r.fps.average).toBeGreaterThan(144);
    expect(r.fps.onePercentLow).toBeLessThan(144);
    expect(r.fps.gpuLoad).toBeLessThan(r.fps.cpuLoad);
  });

  it("prefers a drop-in CPU on the same socket as the top upgrade", () => {
    const r = runPcDiagnosis(base);
    expect(r.topUpgrade?.category).toBe("cpu");
    expect(r.topUpgrade?.dropIn).toBe(true);
    expect(r.topUpgrade?.gainPercent).toBeGreaterThan(20);
  });

  it("flags a GPU bottleneck for a strong CPU with a weak GPU", () => {
    const r = runPcDiagnosis({ ...base, cpuId: "r7-7800x3d", gpuId: "gtx-1650", monitorHz: 240 });
    expect(r.bottleneck.type).toBe("gpu");
    expect(r.bottleneck.severity).toBe("critical");
    expect(r.tips.map((t) => t.id)).toContain("low-graphics");
    expect(r.upgrades.entry.concat(r.upgrades.mid).some((u) => u.category === "gpu")).toBe(true);
  });

  it("reports RAM shortage for 8GB regardless of CPU/GPU", () => {
    const r = runPcDiagnosis({ ...base, cpuId: "i5-14600k", gpuId: "rtx-4070-super", ramId: "8-single" });
    expect(r.bottleneck.type).toBe("ram");
    expect(r.topUpgrade?.category).toBe("ram");
  });

  it("calls a high-end PC on a 144Hz monitor balanced and suggests a faster monitor", () => {
    const r = runPcDiagnosis({ ...base, cpuId: "r7-9800x3d", gpuId: "rtx-5070", ramId: "32-dual" });
    expect(r.bottleneck.type).toBe("balanced");
    expect(r.bottleneck.severity).toBe("good");
    expect(r.gear.monitor?.hz).toBeGreaterThan(144);
  });

  it("puts a 144Hz monitor first when a capable PC is stuck on 60Hz", () => {
    const r = runPcDiagnosis({ ...base, cpuId: "i5-12400f", gpuId: "rtx-4060", monitorHz: 60 });
    expect(r.topUpgrade?.category).toBe("monitor");
    expect(r.sideIssues.join(" ")).toContain("144Hz");
  });

  it("warns about single-channel RAM as a side issue", () => {
    const r = runPcDiagnosis({ ...base, ramId: "16-single" });
    expect(r.sideIssues.some((s) => s.includes("싱글채널"))).toBe(true);
    expect(r.tips.map((t) => t.id)).toContain("dual-channel");
  });

  it("does not suggest NVIDIA Reflex on AMD GPUs", () => {
    const r = runPcDiagnosis({ ...base, gpuId: "rx-6600", symptoms: ["input-lag"] });
    expect(r.tips.map((t) => t.id)).not.toContain("reflex");
    const nv = runPcDiagnosis({ ...base, symptoms: ["input-lag"] });
    expect(nv.tips.map((t) => t.id)).toContain("reflex");
  });

  it("matches mice to grip, hand size and budget", () => {
    const r = runPcDiagnosis({ ...base, gear: { grip: "fingertip", handSize: "small", budget: "mid" } });
    expect(r.gear.generic).toBe(false);
    expect(r.gear.mice).toHaveLength(3);
    for (const m of r.gear.mice) {
      expect(m.grips).toContain("fingertip");
      expect(m.handSizes).toContain("small");
    }
  });

  it("never recommends an upgrade that is slower than the current part", () => {
    const r = runPcDiagnosis({ ...base, cpuId: "r7-9800x3d", gpuId: "rtx-5080", ramId: "32-dual", monitorHz: 480 });
    const all = [...r.upgrades.entry, ...r.upgrades.mid, ...r.upgrades.high];
    expect(all.filter((u) => u.category === "cpu")).toHaveLength(0);
  });

  it("throws on unknown parts", () => {
    expect(() => runPcDiagnosis({ ...base, cpuId: "nope" })).toThrow();
  });

  it("formats a shareable text summary", () => {
    const text = formatPcDiagnosisText(runPcDiagnosis(base));
    expect(text).toContain("Ryzen 5 3600");
    expect(text).toContain("CPU 병목");
  });
});
