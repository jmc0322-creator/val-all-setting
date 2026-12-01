/**
 * VALORANT sensitivity math.
 * VALORANT yaw = 0.07° per mouse count at sensitivity 1.0.
 */
import { sensConversions } from "@/data/settingsPresets";

export const VALORANT_YAW = 0.07;

export const calcEdpi = (dpi: number, sens: number) => Math.round(dpi * sens * 100) / 100;

/** In-game sensitivity that yields the given eDPI at this DPI (3 decimals). */
export const sensForEdpi = (dpi: number, edpi: number) => Math.round((edpi / dpi) * 1000) / 1000;

/** Centimetres of mouse travel for a full 360° turn. */
export const cmPer360 = (dpi: number, sens: number) => {
  if (dpi <= 0 || sens <= 0) return 0;
  return Math.round(((360 / (VALORANT_YAW * sens * dpi)) * 2.54) * 10) / 10;
};

/** Convert another game's sensitivity (same DPI) to VALORANT. */
export function convertToValorant(game: string, sens: number): number | null {
  const conv = sensConversions.find((c) => c.game === game);
  if (!conv || sens <= 0) return null;
  return Math.round((sens / conv.divisor) * 1000) / 1000;
}

/** Rough feel label for an eDPI value. */
export function describeEdpi(edpi: number): string {
  if (edpi < 200) return "매우 낮음 (큰 패드·팔 조준)";
  if (edpi < 260) return "낮음 (정밀 조준 위주)";
  if (edpi <= 340) return "보통 (프로 평균대)";
  if (edpi <= 450) return "높음 (빠른 반응 위주)";
  return "매우 높음 (미세 조준이 어려울 수 있음)";
}
