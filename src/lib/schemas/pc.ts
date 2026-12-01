import * as z from "zod/mini";

import { cpus, gpus, ramOptions } from "@/data/hardware";

const ids = <T extends { id: string }>(items: T[]) => items.map((i) => i.id) as [string, ...string[]];

export const refreshRateSchema = z.literal([60, 75, 144, 165, 240, 280, 360, 480], {
  error: "모니터 주사율을 선택해 주세요.",
});

export const pcSpecSchema = z.object({
  cpuId: z.enum(ids(cpus), { error: "CPU를 선택해 주세요." }),
  gpuId: z.enum(ids(gpus), { error: "그래픽카드를 선택해 주세요." }),
  ramId: z.enum(ids(ramOptions), { error: "램 구성을 선택해 주세요." }),
  monitorHz: refreshRateSchema,
});

export const pcSymptomsSchema = z.object({
  symptoms: z
    .array(z.enum(["fps-drop-fight", "stutter", "input-lag", "upgrade-advice"]))
    .check(z.minLength(1, "겪고 있는 증상을 하나 이상 선택해 주세요.")),
});

export const pcGearSchema = z.object({
  gear: z.optional(
    z.object({
      handSize: z.optional(z.enum(["small", "medium", "large"])),
      grip: z.optional(z.enum(["palm", "claw", "fingertip"])),
      budget: z.optional(z.enum(["entry", "mid", "high"])),
    })
  ),
});

/** Full wizard payload (steps 1-3 merged). */
export const pcDiagnosisSchema = z.extend(pcSpecSchema, { ...pcSymptomsSchema.shape, ...pcGearSchema.shape });
export type PcDiagnosisFormValues = z.output<typeof pcDiagnosisSchema>;
