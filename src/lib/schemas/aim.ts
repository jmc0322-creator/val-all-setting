import * as z from "zod/mini";

const weakness = ["first-shot-miss", "spray-control", "tracking-shake", "low-crosshair", "panic-overaim"] as const;

export const aimDiagnosisSchema = z
  .object({
    rank: z.enum(
      ["iron", "bronze", "silver", "gold", "platinum", "diamond", "ascendant", "immortal", "radiant"],
      { error: "현재 티어를 선택해 주세요." }
    ),
    weapon: z.enum(["vandal", "phantom", "sheriff", "spectre", "operator", "guardian"], {
      error: "주력 무기를 선택해 주세요.",
    }),
    primaryWeakness: z.enum(weakness, { error: "가장 자주 지는 교전 패턴을 선택해 주세요." }),
    secondaryWeakness: z.optional(z.enum(weakness)),
    minutes: z.literal([5, 10, 15], { error: "하루 투자 가능 시간을 선택해 주세요." }),
    tendency: z.enum(["over", "under", "unsure"], { error: "조준 경향을 선택해 주세요." }),
    currentDpi: z.optional(
      z.number({ error: "DPI를 숫자로 입력해 주세요." }).check(z.int(), z.minimum(100, "DPI를 확인해 주세요."), z.maximum(32000, "DPI를 확인해 주세요."))
    ),
    currentSens: z.optional(
      z.number({ error: "감도를 숫자로 입력해 주세요." }).check(z.positive("0보다 큰 값을 입력해 주세요."), z.maximum(10, "감도를 확인해 주세요."))
    ),
  })
  .check(
    z.refine((v) => (v.currentDpi === undefined) === (v.currentSens === undefined), {
      path: ["currentSens"],
      message: "DPI와 감도를 함께 입력해 주세요.",
    })
  );

export type AimDiagnosisFormValues = z.output<typeof aimDiagnosisSchema>;
