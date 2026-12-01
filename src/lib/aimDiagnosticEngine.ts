/**
 * Aim Clinic engine: maps survey answers to a weakness profile, a timed drill
 * routine, and a concrete sensitivity prescription.
 */
import { findWeakness, ranks, weapons } from "@/data/aimRoutines";
import type {
  Drill,
  PracticeMinutes,
  Rank,
  WeaknessId,
  WeaknessProfile,
  WeaponId,
} from "@/types";
import { formatDuration } from "./format";
import { calcEdpi, cmPer360, sensForEdpi } from "./sensitivity";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type AimTendency = "over" | "under" | "unsure";

export type AimDiagnosisInput = {
  rank: Rank;
  weapon: WeaponId;
  /** Most frequent losing pattern. */
  primaryWeakness: WeaknessId;
  /** Optional second pattern. */
  secondaryWeakness?: WeaknessId;
  minutes: PracticeMinutes;
  /** Do you usually overshoot or undershoot targets? */
  tendency: AimTendency;
  /** Optional current settings for concrete numbers. */
  currentDpi?: number;
  currentSens?: number;
};

export type SensitivityPrescription = {
  direction: "down" | "up" | "keep";
  changePercent: number;
  guide: string;
  /** Present when current DPI/sens were provided. */
  current?: { dpi: number; sens: number; edpi: number; cm360: number };
  suggested?: { sens: number; edpi: number; cm360: number };
};

export type AimDiagnosisResult = {
  input: AimDiagnosisInput;
  primary: WeaknessProfile;
  secondary?: WeaknessProfile;
  rankLabel: string;
  weaponLabel: string;
  headline: string;
  summary: string;
  principle: string[];
  /** Weapon/rank specific advice layered on top of the profile. */
  contextTips: string[];
  routine: { drills: Drill[]; totalSec: number };
  sensitivity: SensitivityPrescription;
  learningPoints: string[];
  videos: WeaknessProfile["videos"];
};

export class AimDiagnosisError extends Error {}

/* ------------------------------------------------------------------ */
/* Context                                                             */
/* ------------------------------------------------------------------ */

const LOW_RANKS: Rank[] = ["iron", "bronze", "silver"];
const HIGH_RANKS: Rank[] = ["diamond", "ascendant", "immortal", "radiant"];

const WEAPON_TIPS: Partial<Record<WeaponId, Partial<Record<WeaknessId, string>>>> & {
  default: Partial<Record<WeaponId, string>>;
} = {
  default: {
    vandal: "밴달은 거리와 관계없이 헤드 한 발이면 끝납니다. 연사보다 첫 발 정확도에 투자하는 게 가장 효율적입니다.",
    phantom: "팬텀은 근·중거리 연사가 강점입니다. 원거리에서는 데미지가 줄어드니 2~3발 버스트로 끊으세요.",
    sheriff: "셰리프는 이동 중 정확도가 매우 낮습니다. 반드시 멈춘 뒤 한 발씩 쏘세요.",
    spectre: "스펙터는 근거리 이동 사격 허용 범위가 넓지만, 중거리부터는 멈춰서 짧게 끊어야 합니다.",
    guardian: "가디언은 연사 속도를 너무 올리면 탄이 튑니다. 일정한 리듬으로 한 발씩 쏘세요.",
    operator: "오퍼레이터는 플릭보다 각을 미리 잡아두는 배치가 핵심입니다. 스코프 상태로 오래 기다리지 마세요.",
  },
  vandal: {
    "spray-control": "밴달은 반동 회복이 느립니다. 중거리에서 4발 이상 연사하지 말고 버스트 후 리셋하세요.",
  },
  phantom: {
    "first-shot-miss": "팬텀은 원거리 헤드 한 방이 안 되므로, 초탄 후 2~3발을 이어 쏘는 '탭+버스트'를 연습하세요.",
  },
  operator: {
    "spray-control": "오퍼레이터에는 스프레이가 없습니다. 대신 볼트 액션 후 재조준 시간을 줄이는 연습이 필요합니다.",
    "tracking-shake": "오퍼레이터는 트래킹보다 적이 지나갈 지점에 미리 조준해 두는 '앵커링'이 효과적입니다.",
  },
};

function buildContextTips(input: AimDiagnosisInput): string[] {
  const tips: string[] = [];
  const specific = WEAPON_TIPS[input.weapon]?.[input.primaryWeakness];
  const general = WEAPON_TIPS.default[input.weapon];
  if (specific) tips.push(specific);
  else if (general) tips.push(general);

  if (LOW_RANKS.includes(input.rank)) {
    tips.push("이 구간에서는 에임 피지컬보다 크로스헤어 배치와 정지 사격 같은 기본기가 승률을 가장 크게 바꿉니다.");
  } else if (HIGH_RANKS.includes(input.rank)) {
    tips.push("상위 구간에서는 새 기술보다 '매일 같은 루틴으로 컨디션 편차를 줄이는 것'이 핵심입니다. 경쟁전 전 루틴을 고정하세요.");
  }
  return tips;
}

/* ------------------------------------------------------------------ */
/* Sensitivity                                                         */
/* ------------------------------------------------------------------ */

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function prescribeSensitivity(
  profile: WeaknessProfile,
  tendency: AimTendency,
  currentDpi?: number,
  currentSens?: number
): SensitivityPrescription {
  let { direction, changePercent } = profile.sensitivity;
  let guide = profile.sensitivity.guide;

  // The user's own over/under-aim report overrides a "keep" profile and
  // tempers a profile that points the other way.
  if (tendency === "over") {
    if (direction === "up") {
      direction = "keep";
      changePercent = 0;
      guide = "약점 유형상 감도를 올릴 수 있지만 과조준 경향이 있어 현재 감도를 유지하는 것을 권합니다.";
    } else if (direction === "keep") {
      direction = "down";
      changePercent = -10;
      guide = "조준이 목표를 자주 지나친다면 감도가 손에 비해 높다는 신호입니다. 10% 낮춰 1주일 사용해 보세요.";
    } else {
      changePercent = Math.min(changePercent, -10);
    }
  } else if (tendency === "under") {
    if (direction === "down") {
      direction = "keep";
      changePercent = 0;
      guide = "약점 유형상 감도를 낮출 수 있지만 미조준(덜 가는) 경향이 있어 현재 감도를 유지하고 드릴에 집중하세요.";
    } else if (direction === "keep") {
      direction = "up";
      changePercent = 10;
      guide = "목표에 못 미쳐 한 번 더 움직여야 한다면(미조준) 감도를 10% 올려 보세요.";
    }
  }

  const result: SensitivityPrescription = { direction, changePercent, guide };

  if (currentDpi && currentSens && currentDpi > 0 && currentSens > 0) {
    const edpi = calcEdpi(currentDpi, currentSens);
    result.current = { dpi: currentDpi, sens: currentSens, edpi, cm360: cmPer360(currentDpi, currentSens) };
    if (changePercent !== 0) {
      const nextEdpi = Math.round(clamp(edpi * (1 + changePercent / 100), 120, 800));
      const nextSens = sensForEdpi(currentDpi, nextEdpi);
      result.suggested = {
        sens: nextSens,
        edpi: calcEdpi(currentDpi, nextSens),
        cm360: cmPer360(currentDpi, nextSens),
      };
    }
  }

  return result;
}

/* ------------------------------------------------------------------ */
/* Entry point                                                         */
/* ------------------------------------------------------------------ */

export function runAimDiagnosis(input: AimDiagnosisInput): AimDiagnosisResult {
  const primary = findWeakness(input.primaryWeakness);
  if (!primary) throw new AimDiagnosisError("알 수 없는 약점 유형입니다.");
  const secondary =
    input.secondaryWeakness && input.secondaryWeakness !== input.primaryWeakness
      ? findWeakness(input.secondaryWeakness)
      : undefined;

  const rankLabel = ranks.find((r) => r.id === input.rank)?.label ?? input.rank;
  const weaponLabel = weapons.find((w) => w.id === input.weapon)?.label ?? input.weapon;

  const drills = primary.routines[input.minutes];
  const totalSec = drills.reduce((sum, d) => sum + d.durationSec, 0);

  const learningPoints = [...primary.learningPoints];
  if (secondary) learningPoints.push(`보조 과제(${secondary.name}): ${secondary.learningPoints[0]}`);

  return {
    input,
    primary,
    secondary,
    rankLabel,
    weaponLabel,
    headline: `핵심 약점: ${primary.name}`,
    summary: primary.summary,
    principle: primary.principle,
    contextTips: buildContextTips(input),
    routine: { drills, totalSec },
    sensitivity: prescribeSensitivity(primary, input.tendency, input.currentDpi, input.currentSens),
    learningPoints,
    videos: primary.videos,
  };
}

/** Plain-text summary for copy/share. */
export function formatAimDiagnosisText(r: AimDiagnosisResult): string {
  const s = r.sensitivity;
  const sensLine =
    s.current && s.suggested
      ? `감도: ${s.current.sens} → ${s.suggested.sens} (eDPI ${s.current.edpi} → ${s.suggested.edpi})`
      : s.direction === "keep"
        ? "감도: 현재 유지"
        : `감도: ${s.changePercent > 0 ? "+" : ""}${s.changePercent}% 조정`;

  return [
    "[GAMER.OS 에임 클리닉 처방]",
    `${r.rankLabel} · 주력 ${r.weaponLabel}`,
    r.headline + (r.secondary ? ` (보조: ${r.secondary.name})` : ""),
    `오늘의 루틴 (${r.input.minutes}분):`,
    ...r.routine.drills.map((d, i) => `  ${i + 1}. ${d.name} - ${formatDuration(d.durationSec)}`),
    sensLine,
  ].join("\n");
}
