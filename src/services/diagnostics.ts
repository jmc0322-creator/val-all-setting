/**
 * Diagnostics service: the only entry point UI code should use to run a
 * diagnosis. Validates input, runs the local engine, and records history.
 *
 * Methods are async on purpose. Swapping the engine for an API route,
 * Supabase function or LLM call later changes only this file.
 */
import { runAimDiagnosis, type AimDiagnosisResult } from "@/lib/aimDiagnosticEngine";
import { runPcDiagnosis, type PcDiagnosisResult } from "@/lib/pcDiagnosticEngine";
import {
  aimDiagnosisSchema,
  onboardingSchema,
  pcDiagnosisSchema,
  type AimDiagnosisFormValues,
  type OnboardingFormValues,
  type PcDiagnosisFormValues,
} from "@/lib/schemas";
import { generateOnboarding, type OnboardingResult } from "@/lib/settingsEngine";
import { addHistory } from "@/lib/storage";

type RunOptions = {
  /** Save to LocalStorage history (default true). */
  save?: boolean;
};

export const diagnosticsService = {
  async runPc(values: PcDiagnosisFormValues, opts: RunOptions = {}): Promise<PcDiagnosisResult> {
    const input = pcDiagnosisSchema.parse(values);
    const result = runPcDiagnosis(input);
    if (opts.save !== false) {
      addHistory("pc", `${result.bottleneck.label} · 평균 ${result.fps.average}fps`, input);
    }
    return result;
  },

  async runAim(values: AimDiagnosisFormValues, opts: RunOptions = {}): Promise<AimDiagnosisResult> {
    const input = aimDiagnosisSchema.parse(values);
    const result = runAimDiagnosis(input);
    if (opts.save !== false) {
      addHistory("aim", `${result.primary.name} · ${result.input.minutes}분 루틴`, input);
    }
    return result;
  },

  async generateOnboarding(values: OnboardingFormValues, opts: RunOptions = {}): Promise<OnboardingResult> {
    const input = onboardingSchema.parse(values);
    const result = generateOnboarding(input);
    if (opts.save !== false) {
      addHistory(
        "onboarding",
        `${input.monitorHz}Hz · ${input.dpi} DPI · 감도 ${result.sensitivity.sens}`,
        input
      );
    }
    return result;
  },
};
