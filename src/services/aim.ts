import { runAimDiagnosis, type AimDiagnosisResult } from "@/lib/aimDiagnosticEngine";
import { aimDiagnosisSchema, type AimDiagnosisFormValues } from "@/lib/schemas/aim";
import { addHistory } from "@/lib/storage";
import type { RunOptions } from "./types";

export const aimService = {
  async run(values: AimDiagnosisFormValues, opts: RunOptions = {}): Promise<AimDiagnosisResult> {
    const input = aimDiagnosisSchema.parse(values);
    const result = runAimDiagnosis(input);
    if (opts.save !== false) {
      addHistory("aim", `${result.primary.name} · ${result.input.minutes}분 루틴`, input);
    }
    return result;
  },
};
