/**
 * Onboarding setting generator: graphics table, starting sensitivity,
 * crosshair picks for a new player.
 */
import {
  crosshairPresets,
  findGraphicsPreset,
  findSensitivityGuide,
} from "@/data/settingsPresets";
import type { CrosshairPreset, ExperienceLevel, GraphicsPreset, MouseDpi } from "@/types";
import { calcEdpi, cmPer360, convertToValorant, describeEdpi, sensForEdpi } from "./sensitivity";

export type OnboardingInput = {
  monitorHz: number;
  dpi: MouseDpi;
  experience: ExperienceLevel;
  /** Optional: carry over sensitivity from another FPS (same DPI). */
  previousGame?: { game: string; sens: number };
};

export type SensitivityRecommendation = {
  dpi: number;
  sens: number;
  edpi: number;
  cm360: number;
  feel: string;
  range: { edpi: [number, number]; sens: [number, number] };
  source: "default" | "converted";
  advice: string;
};

export type OnboardingResult = {
  input: OnboardingInput;
  graphics: GraphicsPreset;
  frameTarget: number;
  sensitivity: SensitivityRecommendation;
  crosshairs: CrosshairPreset[];
  notes: string[];
};

export function generateOnboarding(input: OnboardingInput): OnboardingResult {
  const guide = findSensitivityGuide(input.experience);
  const graphics = findGraphicsPreset(input.monitorHz);

  let sens = sensForEdpi(input.dpi, guide.baseEdpi);
  let source: SensitivityRecommendation["source"] = "default";
  if (input.experience === "fps-veteran" && input.previousGame) {
    const converted = convertToValorant(input.previousGame.game, input.previousGame.sens);
    if (converted) {
      sens = converted;
      source = "converted";
    }
  }
  const edpi = calcEdpi(input.dpi, sens);

  const notes: string[] = [];
  if (input.monitorHz <= 75) {
    notes.push("60~75Hz 모니터에서는 프레임이 높아도 화면에 보이는 장수가 제한됩니다. 144Hz 이상 모니터가 가장 체감이 큰 업그레이드입니다.");
  }
  if (input.dpi === 400) {
    notes.push("400 DPI는 미세 조준이 안정적이지만 바탕화면 커서가 느리게 느껴질 수 있습니다. 윈도우 포인터 속도는 건드리지 말고 그대로 두세요.");
  }
  if (input.dpi === 1600) {
    notes.push("1600 DPI는 인게임 감도가 매우 낮은 값(0.1대)이 됩니다. 정상이니 걱정하지 마세요.");
  }
  if (source === "converted" && (edpi < guide.edpiRange[0] || edpi > guide.edpiRange[1])) {
    notes.push(`변환된 eDPI ${edpi}는 일반적인 범위(${guide.edpiRange[0]}~${guide.edpiRange[1]})를 벗어납니다. 손에 익은 감도라면 유지해도 되지만, 초탄이 자주 빗나가면 범위 안으로 조정해 보세요.`);
  }

  // Beginners: outlined crosshair first, since visibility matters most.
  const crosshairs =
    input.experience === "new"
      ? [
          ...crosshairPresets.filter((c) => c.id === "outlined-green"),
          ...crosshairPresets.filter((c) => c.id !== "outlined-green"),
        ]
      : crosshairPresets;

  return {
    input,
    graphics,
    // Aim for ~2× refresh rate, capped where returns diminish.
    frameTarget: Math.min(Math.max(input.monitorHz * 2, 144), 600),
    sensitivity: {
      dpi: input.dpi,
      sens,
      edpi,
      cm360: cmPer360(input.dpi, sens),
      feel: describeEdpi(edpi),
      range: {
        edpi: guide.edpiRange,
        sens: [sensForEdpi(input.dpi, guide.edpiRange[0]), sensForEdpi(input.dpi, guide.edpiRange[1])],
      },
      source,
      advice: guide.advice,
    },
    crosshairs,
    notes,
  };
}
