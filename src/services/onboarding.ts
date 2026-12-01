import { onboardingSchema, type OnboardingFormValues } from "@/lib/schemas/onboarding";
import { generateOnboarding, type OnboardingResult } from "@/lib/settingsEngine";
import { addHistory } from "@/lib/storage";
import type { RunOptions } from "./types";

export const onboardingService = {
  async generate(values: OnboardingFormValues, opts: RunOptions = {}): Promise<OnboardingResult> {
    const input = onboardingSchema.parse(values);
    const result = generateOnboarding(input);
    if (opts.save !== false) {
      addHistory("onboarding", `${input.monitorHz}Hz · ${input.dpi} DPI · 감도 ${result.sensitivity.sens}`, input);
    }
    return result;
  },
};
