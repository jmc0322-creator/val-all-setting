import * as z from "zod/mini";

import { sensConversions } from "@/data/settingsPresets";

const previousGameSchema = z.object({
  game: z.enum(sensConversions.map((c) => c.game) as [string, ...string[]]),
  sens: z
    .number({ error: "감도를 숫자로 입력해 주세요." })
    .check(z.positive("0보다 큰 값을 입력해 주세요."), z.maximum(100, "감도 값을 확인해 주세요.")),
});

export const onboardingSchema = z
  .object({
    monitorHz: z.literal([60, 144, 240, 360], { error: "모니터 주사율을 선택해 주세요." }),
    dpi: z.literal([400, 800, 1600], { error: "마우스 DPI를 선택해 주세요." }),
    experience: z.enum(["new", "fps-veteran"], { error: "게임 경험을 선택해 주세요." }),
    // The converter is optional: a game picked without a sensitivity is ignored.
    previousGame: z.pipe(
      z.transform((v: unknown) =>
        v && typeof v === "object" && (v as { sens?: unknown }).sens !== undefined ? v : undefined
      ),
      z.optional(previousGameSchema)
    ),
  })
  .check(
    z.refine((v) => v.experience === "fps-veteran" || !v.previousGame, {
      path: ["previousGame"],
      message: "감도 변환은 다른 FPS 경험이 있을 때만 사용할 수 있습니다.",
    })
  );

export type OnboardingFormValues = z.output<typeof onboardingSchema>;
