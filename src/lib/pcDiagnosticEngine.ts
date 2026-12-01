/**
 * PC Doctor engine: FPS estimation, bottleneck detection, optimization tips,
 * upgrade and gear recommendations.
 *
 * Pure functions only. No React, no storage, no network, so the same logic can
 * run on the client today and behind an API route (or be replaced by an LLM
 * call) later without touching the UI.
 */
import { cpus, findCpu, findGpu, findRam, gpus, ramOptions } from "@/data/hardware";
import { mice, monitors, mousepads, upgradeRecommendations } from "@/data/gears";
import { optimizationTips } from "@/data/optimizationTips";
import type {
  BudgetTier,
  Cpu,
  GamingMonitor,
  Gpu,
  GripStyle,
  HandSize,
  Mouse,
  Mousepad,
  OptimizationTip,
  PcSymptom,
  RamOption,
  UpgradeRecommendation,
} from "@/types";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type PcDiagnosisInput = {
  cpuId: string;
  gpuId: string;
  ramId: string;
  monitorHz: number;
  symptoms: PcSymptom[];
  gear?: {
    handSize?: HandSize;
    grip?: GripStyle;
    budget?: BudgetTier;
  };
};

export type BottleneckType = "cpu" | "gpu" | "ram" | "balanced";
export type Severity = "good" | "warning" | "critical";

export type FpsEstimate = {
  /** Typical average in a Deathmatch-like load. */
  average: number;
  /** Typical range during regular play. */
  range: [number, number];
  /** Approximate 1% low (what you feel in heavy fights). */
  onePercentLow: number;
  /** Ceiling each part could reach alone. */
  cpuCap: number;
  gpuCap: number;
  /** Approx. utilisation (0-100) of each part at the estimated FPS. */
  cpuLoad: number;
  gpuLoad: number;
};

export type Bottleneck = {
  type: BottleneckType;
  /** The part that limits FPS, even when the result is "balanced". */
  limiter: "cpu" | "gpu";
  severity: Severity;
  label: string;
  headline: string;
  details: string[];
};

export type UpgradePick = UpgradeRecommendation & {
  /** FPS after this upgrade alone, when it can be estimated. */
  expectedAverage?: number;
  gainPercent?: number;
  /** True when the part drops into the current platform. */
  dropIn?: boolean;
};

export type GearPicks = {
  mice: Mouse[];
  mousepads: Mousepad[];
  monitor?: GamingMonitor;
  /** True when Step 3 was skipped and these are general picks. */
  generic: boolean;
};

export type PcDiagnosisResult = {
  input: PcDiagnosisInput;
  parts: { cpu: Cpu; gpu: Gpu; ram: RamOption };
  fps: FpsEstimate;
  bottleneck: Bottleneck;
  /** Warnings about the config that are not the primary bottleneck. */
  sideIssues: string[];
  tips: OptimizationTip[];
  upgrades: Record<BudgetTier, UpgradePick[]>;
  /** The single most impactful next step. */
  topUpgrade?: UpgradePick;
  gear: GearPicks;
};

export class PcDiagnosisError extends Error {}

/* ------------------------------------------------------------------ */
/* FPS estimation                                                      */
/* ------------------------------------------------------------------ */

/**
 * Smooth minimum: close to min(a, b) when one is much lower, and a bit below
 * both when they are close (both parts are then partly limiting).
 */
function softMin(a: number, b: number, k = 4) {
  return Math.pow(Math.pow(a, -k) + Math.pow(b, -k), -1 / k);
}

const round5 = (n: number) => Math.round(n / 5) * 5;

export function estimateFps(cpu: Cpu, gpu: Gpu, ram: RamOption): FpsEstimate {
  // RAM speed / channels mostly hurt the CPU side of the pipeline.
  const cpuCap = cpu.valorantFpsCap * ram.fpsFactor;
  const gpuCap = gpu.valorantFpsCap;
  const average = softMin(cpuCap, gpuCap);

  // CPU-bound systems dip harder in fights; X3D chips have better lowRatio.
  const cpuBoundShare = Math.min(1, gpuCap / cpuCap); // 1 = fully CPU bound
  let lowRatio = cpu.lowRatio * cpuBoundShare + 0.62 * (1 - cpuBoundShare);
  if (ram.stutterRisk) lowRatio *= 0.8;

  return {
    average: round5(average),
    range: [round5(average * 0.8), round5(average * 1.08)],
    onePercentLow: round5(average * lowRatio),
    cpuCap: round5(cpuCap),
    gpuCap: round5(gpuCap),
    cpuLoad: Math.min(100, Math.round((average / cpuCap) * 100)),
    gpuLoad: Math.min(100, Math.round((average / gpuCap) * 100)),
  };
}

/* ------------------------------------------------------------------ */
/* Bottleneck                                                          */
/* ------------------------------------------------------------------ */

function severityFor(fps: FpsEstimate, hz: number): Severity {
  if (fps.onePercentLow >= hz) return "good";
  if (fps.average >= hz) return "warning";
  return "critical";
}

export function detectBottleneck(
  fps: FpsEstimate,
  ram: RamOption,
  monitorHz: number,
  partNames: { cpu: string; gpu: string }
): Bottleneck {
  const severity = severityFor(fps, monitorHz);
  const limiter: "cpu" | "gpu" = fps.cpuCap <= fps.gpuCap ? "cpu" : "gpu";
  const ratio = fps.cpuCap / fps.gpuCap;
  const target = `${monitorHz}Hz`;

  // 1) RAM shortage dominates everything else: it causes hitching.
  if (ram.capacityGB < 16) {
    return {
      type: "ram",
      limiter,
      severity: severity === "good" ? "warning" : "critical",
      label: "RAM 부족",
      headline: `${ram.capacityGB}GB 메모리가 끊김의 가장 큰 원인입니다.`,
      details: [
        "발로란트와 윈도우, 디스코드·브라우저를 함께 쓰면 8GB로는 메모리가 가득 차 순간 끊김이 생깁니다.",
        "16GB(8GB×2 듀얼채널)로 늘리는 것이 가장 저렴하고 효과가 큰 업그레이드입니다.",
      ],
    };
  }

  // 2) Comfortable at this refresh rate → balanced, still name the limiter.
  if (severity === "good") {
    return {
      type: "balanced",
      limiter,
      severity,
      label: "균형 양호",
      headline: `${target} 모니터를 충분히 활용하고 있습니다.`,
      details: [
        `교전 중 최저 프레임(약 ${fps.onePercentLow}fps)도 주사율 이상으로 유지됩니다.`,
        `더 높은 주사율로 갈 때는 ${limiter === "cpu" ? `CPU(${partNames.cpu})` : `GPU(${partNames.gpu})`}가 먼저 한계에 닿습니다.`,
      ],
    };
  }

  const shortfall =
    severity === "critical"
      ? `평균 프레임(약 ${fps.average}fps)이 ${target}에 못 미칩니다.`
      : `평균은 ${target} 이상이지만 교전 중에는 약 ${fps.onePercentLow}fps까지 떨어집니다.`;

  // 3) Close caps → both parts limit about equally.
  if (ratio >= 0.85 && ratio <= 1.15) {
    return {
      type: "balanced",
      limiter,
      severity,
      label: "균형 (전체 성능 부족)",
      headline: `CPU와 GPU가 비슷한 수준이라 한 부품만 바꾸면 효과가 제한적입니다.`,
      details: [
        shortfall,
        "부품 간 균형은 좋지만 목표 주사율 대비 전체 성능이 부족합니다. 소프트웨어 최적화를 먼저 적용해 보세요.",
      ],
    };
  }

  if (limiter === "cpu") {
    return {
      type: "cpu",
      limiter,
      severity,
      label: "CPU 병목",
      headline: `${partNames.cpu}가 프레임 상한을 막고 있습니다.`,
      details: [
        shortfall,
        `GPU는 약 ${fps.gpuCap}fps까지 낼 수 있지만 CPU가 약 ${fps.cpuCap}fps에서 막혀 GPU 사용률이 ${fps.gpuLoad}% 수준에 머뭅니다.`,
        "발로란트는 CPU 의존도가 높아 그래픽 옵션을 낮춰도 프레임이 거의 오르지 않습니다.",
      ],
    };
  }

  return {
    type: "gpu",
    limiter,
    severity,
    label: "GPU 병목",
    headline: `${partNames.gpu}가 프레임 상한을 막고 있습니다.`,
    details: [
      shortfall,
      `CPU는 약 ${fps.cpuCap}fps까지 감당하지만 GPU가 약 ${fps.gpuCap}fps에서 한계입니다.`,
      "그래픽 옵션을 모두 낮추면 프레임을 일부 회복할 수 있습니다.",
    ],
  };
}

function collectSideIssues(ram: RamOption, gpu: Gpu, monitorHz: number, fps: FpsEstimate) {
  const issues: string[] = [];
  if (ram.capacityGB >= 16 && !ram.dualChannel) {
    issues.push("램이 싱글채널입니다. 같은 용량의 램을 하나 더 꽂아 듀얼채널로 바꾸면 CPU 병목 구간 프레임이 10~20% 오릅니다.");
  }
  if (monitorHz <= 75 && fps.average >= 144) {
    issues.push(`PC는 약 ${fps.average}fps를 낼 수 있는데 ${monitorHz}Hz 모니터라 화면에는 ${monitorHz}장만 보입니다. 144Hz 이상 모니터가 가장 큰 체감 업그레이드입니다.`);
  }
  if (gpu.vramGB <= 4) {
    issues.push(`그래픽카드 메모리가 ${gpu.vramGB}GB라 텍스처 품질은 '낮음'을 권장합니다.`);
  }
  return issues;
}

/* ------------------------------------------------------------------ */
/* Optimization tips                                                   */
/* ------------------------------------------------------------------ */

const IMPACT_ORDER = { high: 0, medium: 1, low: 2 } as const;

export function pickOptimizationTips(
  symptoms: PcSymptom[],
  bottleneck: Bottleneck,
  ram: RamOption,
  gpu: Gpu
): OptimizationTip[] {
  const activeBottlenecks = new Set<"cpu" | "gpu" | "ram">();
  if (bottleneck.type !== "balanced") activeBottlenecks.add(bottleneck.type);
  if (bottleneck.severity !== "good") activeBottlenecks.add(bottleneck.limiter);
  if (!ram.dualChannel || ram.stutterRisk) activeBottlenecks.add("ram");

  return optimizationTips
    .filter((tip) => {
      if (tip.nvidiaOnly && gpu.brand !== "NVIDIA") return false;
      if (tip.id === "dual-channel" && ram.dualChannel) return false;
      if (tip.always) return true;
      if (tip.symptoms?.some((s) => symptoms.includes(s))) return true;
      if (tip.bottlenecks?.some((b) => activeBottlenecks.has(b))) return true;
      return false;
    })
    .sort((a, b) => IMPACT_ORDER[a.impact] - IMPACT_ORDER[b.impact]);
}

/* ------------------------------------------------------------------ */
/* Upgrades                                                            */
/* ------------------------------------------------------------------ */

const BUDGETS: BudgetTier[] = ["entry", "mid", "high"];

function withEstimate(
  rec: UpgradeRecommendation,
  parts: { cpu: Cpu; gpu: Gpu; ram: RamOption },
  baseline: FpsEstimate
): UpgradePick | null {
  let next: FpsEstimate | null = null;
  let dropIn: boolean | undefined;

  if (rec.category === "cpu") {
    const cpu = findCpu(rec.targetId);
    if (!cpu || cpu.valorantFpsCap <= parts.cpu.valorantFpsCap * 1.1) return null;
    dropIn = cpu.socket === parts.cpu.socket;
    next = estimateFps(cpu, parts.gpu, parts.ram);
  } else if (rec.category === "gpu") {
    const gpu = findGpu(rec.targetId);
    if (!gpu || gpu.valorantFpsCap <= parts.gpu.valorantFpsCap * 1.15) return null;
    next = estimateFps(parts.cpu, gpu, parts.ram);
  } else if (rec.category === "ram") {
    const ram = findRam(rec.targetId);
    if (!ram || (parts.ram.dualChannel && parts.ram.capacityGB >= 16)) return null;
    // DDR4 vs DDR5 picks depend on the platform.
    const ddr5 = ["AM5", "LGA1851"].includes(parts.cpu.socket);
    const isDdr5Pick = rec.id.includes("ddr5");
    if (ddr5 !== isDdr5Pick && parts.cpu.socket !== "LGA1700") return null;
    next = estimateFps(parts.cpu, parts.gpu, ram);
  }

  if (!next) return { ...rec };
  const gainPercent = Math.round(((next.average - baseline.average) / baseline.average) * 100);
  if (gainPercent < 5) return null;
  return { ...rec, expectedAverage: next.average, gainPercent, dropIn };
}

export function recommendUpgrades(
  parts: { cpu: Cpu; gpu: Gpu; ram: RamOption },
  fps: FpsEstimate,
  bottleneck: Bottleneck,
  monitorHz: number
): { byBudget: Record<BudgetTier, UpgradePick[]>; top?: UpgradePick } {
  const picks: UpgradePick[] = [];

  for (const rec of upgradeRecommendations) {
    if (rec.category === "monitor") {
      const mon = monitors.find((m) => m.id === rec.targetId);
      if (!mon) continue;
      // Suggest a monitor only when the PC can actually feed it.
      const worthIt = mon.hz > monitorHz && fps.onePercentLow >= mon.hz * 0.9;
      if (worthIt) picks.push({ ...rec });
      continue;
    }
    const pick = withEstimate(rec, parts, fps);
    if (pick) picks.push(pick);
  }

  // Rank by value (FPS gain per won), then nudge: fix RAM problems first,
  // favour the limiting part and drop-in CPUs, and a 60Hz monitor beats all.
  const priority = (p: UpgradePick) => {
    const priceFactor = Math.sqrt(Math.max(p.price.min, 50000) / 100000);
    let score = (p.gainPercent ?? 0) / priceFactor;
    if (p.category === "ram") {
      if (bottleneck.type === "ram") score += 1000;
      else if (!parts.ram.dualChannel) score += 100;
    }
    if (p.category === bottleneck.limiter) score += 30;
    if (p.category === "cpu") score += p.dropIn ? 30 : -15;
    if (p.category === "monitor") score += monitorHz <= 75 ? 2000 : 40;
    return score;
  };
  picks.sort((a, b) => priority(b) - priority(a));

  const byBudget = Object.fromEntries(
    BUDGETS.map((b) => [b, picks.filter((p) => p.budget === b).slice(0, 3)])
  ) as Record<BudgetTier, UpgradePick[]>;

  return { byBudget, top: picks[0] };
}

/* ------------------------------------------------------------------ */
/* Gear                                                                */
/* ------------------------------------------------------------------ */

const budgetDistance = (a: BudgetTier, b: BudgetTier) =>
  Math.abs(BUDGETS.indexOf(a) - BUDGETS.indexOf(b));

export function recommendGear(
  gear: PcDiagnosisInput["gear"],
  monitorHz: number,
  fps: FpsEstimate
): GearPicks {
  const generic = !gear || (!gear.grip && !gear.handSize && !gear.budget);
  const budget = gear?.budget ?? "mid";

  const scoredMice = mice
    .map((m) => {
      let score = 0;
      if (gear?.grip) score += m.grips.includes(gear.grip) ? 3 : -3;
      if (gear?.handSize) score += m.handSizes.includes(gear.handSize) ? 3 : -2;
      const dist = budgetDistance(m.budget, budget);
      score += dist === 0 ? 2 : dist === 1 ? 0 : -3;
      // Mild preference for lighter mice in a tie.
      score -= m.weightG / 200;
      return { m, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.m);

  const pads = [...mousepads]
    .sort((a, b) => {
      const da = budgetDistance(a.budget, budget);
      const db = budgetDistance(b.budget, budget);
      if (da !== db) return da - db;
      // VALORANT favours stopping power: control > balanced > speed.
      const order = { control: 0, balanced: 1, speed: 2 } as const;
      return order[a.surface] - order[b.surface];
    })
    .slice(0, 2);

  const monitor = monitors
    .filter((m) => m.hz > monitorHz && fps.onePercentLow >= m.hz * 0.9)
    .sort((a, b) => b.hz - a.hz)[0];

  return { mice: scoredMice, mousepads: pads, monitor, generic };
}

/* ------------------------------------------------------------------ */
/* Entry point                                                         */
/* ------------------------------------------------------------------ */

export function runPcDiagnosis(input: PcDiagnosisInput): PcDiagnosisResult {
  const cpu = findCpu(input.cpuId);
  const gpu = findGpu(input.gpuId);
  const ram = findRam(input.ramId);
  if (!cpu || !gpu || !ram) {
    throw new PcDiagnosisError("알 수 없는 부품이 선택되었습니다.");
  }
  const parts = { cpu, gpu, ram };

  const fps = estimateFps(cpu, gpu, ram);
  const bottleneck = detectBottleneck(fps, ram, input.monitorHz, { cpu: cpu.name, gpu: gpu.name });
  const sideIssues = collectSideIssues(ram, gpu, input.monitorHz, fps);
  const tips = pickOptimizationTips(input.symptoms, bottleneck, ram, gpu);
  const { byBudget, top } = recommendUpgrades(parts, fps, bottleneck, input.monitorHz);
  const gear = recommendGear(input.gear, input.monitorHz, fps);

  return { input, parts, fps, bottleneck, sideIssues, tips, upgrades: byBudget, topUpgrade: top, gear };
}

/** Plain-text summary for copy/share. */
export function formatPcDiagnosisText(r: PcDiagnosisResult): string {
  const lines = [
    "[GAMER.OS PC 진단 결과]",
    `사양: ${r.parts.cpu.name} / ${r.parts.gpu.name} / ${r.parts.ram.label} / ${r.input.monitorHz}Hz`,
    `예상 프레임: 평균 약 ${r.fps.average}fps (교전 최저 약 ${r.fps.onePercentLow}fps)`,
    `판정: ${r.bottleneck.label} - ${r.bottleneck.headline}`,
  ];
  if (r.topUpgrade) {
    const gain = r.topUpgrade.gainPercent ? ` (예상 +${r.topUpgrade.gainPercent}%)` : "";
    lines.push(`추천 업그레이드: ${r.topUpgrade.title}${gain}`);
  }
  lines.push(`우선 적용할 최적화: ${r.tips.slice(0, 3).map((t) => t.title).join(", ")}`);
  return lines.join("\n");
}

/** Dropdown options, re-exported so pages import from one place. */
export const pcOptions = { cpus, gpus, ramOptions };
