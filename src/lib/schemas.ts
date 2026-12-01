/**
 * Zod schemas for every user input. Forms use these with React Hook Form
 * (zodResolver), and the services layer re-validates before running engines,
 * so the same rules apply if inputs later arrive via an API route.
 */
import { z } from "zod";

import { cpus, gpus, ramOptions } from "@/data/hardware";
import { sensConversions } from "@/data/settingsPresets";

const ids = <T extends { id: string }>(items: T[]) => items.map((i) => i.id) as [string, ...string[]];

export const refreshRateSchema = z.literal([60, 75, 144, 165, 240, 280, 360, 480], {
  error: "모니터 주사율을 선택해 주세요.",
});

/* ---- Onboarding ---------------------------------------------------- */

export const onboardingSchema = z
  .object({
    monitorHz: z.literal([60, 144, 240, 360], { error: "모니터 주사율을 선택해 주세요." }),
    dpi: z.literal([400, 800, 1600], { error: "마우스 DPI를 선택해 주세요." }),
    experience: z.enum(["new", "fps-veteran"], { error: "게임 경험을 선택해 주세요." }),
    // The converter is optional: a game picked without a sensitivity is ignored.
    previousGame: z.preprocess(
      (v) => (v && typeof v === "object" && (v as { sens?: unknown }).sens !== undefined ? v : undefined),
      z
        .object({
          game: z.enum(sensConversions.map((c) => c.game) as [string, ...string[]]),
          sens: z
            .number({ error: "감도를 숫자로 입력해 주세요." })
            .positive("0보다 큰 값을 입력해 주세요.")
            .max(100, "감도 값을 확인해 주세요."),
        })
        .optional()
    ),
  })
  .refine((v) => v.experience === "fps-veteran" || !v.previousGame, {
    path: ["previousGame"],
    message: "감도 변환은 다른 FPS 경험이 있을 때만 사용할 수 있습니다.",
  });

export type OnboardingFormValues = z.infer<typeof onboardingSchema>;

/* ---- PC Doctor ----------------------------------------------------- */

export const pcSpecSchema = z.object({
  cpuId: z.enum(ids(cpus), { error: "CPU를 선택해 주세요." }),
  gpuId: z.enum(ids(gpus), { error: "그래픽카드를 선택해 주세요." }),
  ramId: z.enum(ids(ramOptions), { error: "램 구성을 선택해 주세요." }),
  monitorHz: refreshRateSchema,
});

export const pcSymptomsSchema = z.object({
  symptoms: z
    .array(z.enum(["fps-drop-fight", "stutter", "input-lag", "upgrade-advice"]))
    .min(1, "겪고 있는 증상을 하나 이상 선택해 주세요."),
});

export const pcGearSchema = z.object({
  gear: z
    .object({
      handSize: z.enum(["small", "medium", "large"]).optional(),
      grip: z.enum(["palm", "claw", "fingertip"]).optional(),
      budget: z.enum(["entry", "mid", "high"]).optional(),
    })
    .optional(),
});

/** Full wizard payload (steps 1-3 merged). */
export const pcDiagnosisSchema = pcSpecSchema.extend(pcSymptomsSchema.shape).extend(pcGearSchema.shape);
export type PcDiagnosisFormValues = z.infer<typeof pcDiagnosisSchema>;

/* ---- Aim Clinic ---------------------------------------------------- */

export const aimDiagnosisSchema = z
  .object({
    rank: z.enum(
      ["iron", "bronze", "silver", "gold", "platinum", "diamond", "ascendant", "immortal", "radiant"],
      { error: "현재 티어를 선택해 주세요." }
    ),
    weapon: z.enum(["vandal", "phantom", "sheriff", "spectre", "operator", "guardian"], {
      error: "주력 무기를 선택해 주세요.",
    }),
    primaryWeakness: z.enum(
      ["first-shot-miss", "spray-control", "tracking-shake", "low-crosshair", "panic-overaim"],
      { error: "가장 자주 지는 교전 패턴을 선택해 주세요." }
    ),
    secondaryWeakness: z
      .enum(["first-shot-miss", "spray-control", "tracking-shake", "low-crosshair", "panic-overaim"])
      .optional(),
    minutes: z.literal([5, 10, 15], { error: "하루 투자 가능 시간을 선택해 주세요." }),
    tendency: z.enum(["over", "under", "unsure"], { error: "조준 경향을 선택해 주세요." }),
    currentDpi: z.number().int().min(100).max(32000).optional(),
    currentSens: z.number().positive().max(10).optional(),
  })
  .refine((v) => (v.currentDpi === undefined) === (v.currentSens === undefined), {
    path: ["currentSens"],
    message: "DPI와 감도를 함께 입력해 주세요.",
  });

export type AimDiagnosisFormValues = z.infer<typeof aimDiagnosisSchema>;

/* ---- Community ----------------------------------------------------- */

export const qnaPostSchema = z.object({
  category: z.enum(["frame", "gear", "aim", "beginner"], { error: "카테고리를 선택해 주세요." }),
  title: z.string().trim().min(5, "제목은 5자 이상 입력해 주세요.").max(80, "제목은 80자 이내로 입력해 주세요."),
  question: z
    .string()
    .trim()
    .min(10, "내용은 10자 이상 입력해 주세요.")
    .max(2000, "내용은 2000자 이내로 입력해 주세요."),
  tags: z.array(z.string().trim().min(1).max(20)).max(5, "태그는 5개까지 입력할 수 있습니다.").default([]),
});

export type QnaPostFormValues = z.input<typeof qnaPostSchema>;
