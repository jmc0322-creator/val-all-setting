import { runPcDiagnosis, type PcDiagnosisResult } from "@/lib/pcDiagnosticEngine";
import { pcDiagnosisSchema, type PcDiagnosisFormValues } from "@/lib/schemas/pc";
import { addHistory } from "@/lib/storage";
import type { RunOptions } from "./types";

export const pcService = {
  async run(values: PcDiagnosisFormValues, opts: RunOptions = {}): Promise<PcDiagnosisResult> {
    const input = pcDiagnosisSchema.parse(values);
    const result = runPcDiagnosis(input);
    if (opts.save !== false) {
      addHistory("pc", `${result.bottleneck.label} · 평균 ${result.fps.average}fps`, input);
    }
    return result;
  },
};
