"use client";

import { useMemo, useRef, useState } from "react";
import { Controller, useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";

import { cpus, gpus, monitorOptions, ramOptions } from "@/data/hardware";
import type { PcDiagnosisResult } from "@/lib/pcDiagnosticEngine";
import { pcDiagnosisSchema, type PcDiagnosisFormValues } from "@/lib/schemas";
import { diagnosticsService } from "@/services";
import {
  BUDGET_LABELS,
  GRIP_LABELS,
  HAND_SIZE_LABELS,
  PC_SYMPTOM_LABELS,
  type BudgetTier,
  type GripStyle,
  type HandSize,
  type PcSymptom,
} from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ChoiceGroup } from "@/components/common/choice-group";
import { FormField } from "@/components/common/form-field";
import { SearchSelect, type SearchOption } from "@/components/common/search-select";
import { StepIndicator } from "@/components/common/step-indicator";
import { PcReport } from "./pc-report";

type FormInput = {
  cpuId?: string;
  gpuId?: string;
  ramId?: string;
  monitorHz?: number;
  symptoms: PcSymptom[];
  gear: { handSize?: HandSize; grip?: GripStyle; budget?: BudgetTier };
};

const STEPS = ["PC 사양", "증상", "장비 추천 옵션"];
const STEP_FIELDS: (keyof FormInput)[][] = [["cpuId", "gpuId", "ramId", "monitorHz"], ["symptoms"], []];

const cpuOptions: SearchOption[] = cpus.map((c) => ({
  value: c.id,
  label: c.name,
  group: c.brand,
  hint: `${c.tier}티어`,
  keywords: c.aliases,
}));
const gpuOptions: SearchOption[] = gpus.map((g) => ({
  value: g.id,
  label: g.name,
  group: g.brand,
  hint: `${g.vramGB}GB`,
  keywords: g.aliases,
}));

const symptomDescriptions: Record<PcSymptom, string> = {
  "fps-drop-fight": "스킬·교전이 겹치면 프레임이 급락",
  stutter: "프레임은 높은데 순간적으로 멈칫",
  "input-lag": "마우스 반응이 한 박자 늦은 느낌",
  "upgrade-advice": "뭘 먼저 바꿔야 할지 모르겠음",
};

export function PcWizard() {
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<PcDiagnosisResult | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const { control, handleSubmit, trigger, formState, reset, setValue, getValues } = useForm<
    FormInput,
    unknown,
    PcDiagnosisFormValues
  >({
    resolver: zodResolver(pcDiagnosisSchema) as unknown as Resolver<FormInput, unknown, PcDiagnosisFormValues>,
    defaultValues: { symptoms: [], gear: {} },
    mode: "onSubmit",
  });
  const errors = formState.errors;

  const scrollTop = () => requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));

  const next = async () => {
    const ok = await trigger(STEP_FIELDS[step]);
    if (ok) {
      setStep((s) => s + 1);
      scrollTop();
    }
  };

  const run = handleSubmit(async (values) => {
    const gear = values.gear && Object.values(values.gear).some(Boolean) ? values.gear : undefined;
    const r = await diagnosticsService.runPc({ ...values, gear });
    setResult(r);
    scrollTop();
  });

  const skipGear = () => {
    setValue("gear", {});
    void run();
  };

  const restart = () => {
    setResult(null);
    setStep(0);
    reset({ ...getValues(), symptoms: [], gear: {} });
    scrollTop();
  };

  const monitorChoices = useMemo(
    () => monitorOptions.map((m) => ({ value: m.hz as number, label: m.label })),
    []
  );

  if (result) {
    return (
      <div ref={topRef} className="scroll-mt-20">
        <PcReport result={result} onRestart={restart} />
      </div>
    );
  }

  return (
    <div ref={topRef} className="mx-auto max-w-3xl scroll-mt-20 space-y-6">
      <StepIndicator steps={STEPS} current={step} />
      <Card>
        <CardContent>
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (step < STEPS.length - 1) void next();
              else void run();
            }}
            className="space-y-7"
          >
            {step === 0 && (
              <>
                <div className="grid gap-6 sm:grid-cols-2">
                  <FormField label="CPU" htmlFor="cpu" error={errors.cpuId?.message}>
                    <Controller
                      control={control}
                      name="cpuId"
                      render={({ field }) => (
                        <SearchSelect
                          id="cpu"
                          options={cpuOptions}
                          value={field.value}
                          onChange={field.onChange}
                          placeholder="CPU 선택"
                          invalid={!!errors.cpuId}
                        />
                      )}
                    />
                  </FormField>
                  <FormField label="그래픽카드" htmlFor="gpu" error={errors.gpuId?.message}>
                    <Controller
                      control={control}
                      name="gpuId"
                      render={({ field }) => (
                        <SearchSelect
                          id="gpu"
                          options={gpuOptions}
                          value={field.value}
                          onChange={field.onChange}
                          placeholder="그래픽카드 선택"
                          invalid={!!errors.gpuId}
                        />
                      )}
                    />
                  </FormField>
                </div>
                <p className="-mt-3 text-xs text-muted-foreground">
                  목록에 없으면 가장 비슷한 세대·등급을 고르세요. 작업 관리자 &gt; 성능 탭에서 모델명을 확인할 수 있습니다.
                </p>

                <FormField label="램 구성" error={errors.ramId?.message} hint="작업 관리자 > 성능 > 메모리">
                  <Controller
                    control={control}
                    name="ramId"
                    render={({ field }) => (
                      <ChoiceGroup
                        aria-label="램 구성"
                        columns="grid-cols-1 sm:grid-cols-2"
                        value={field.value}
                        onChange={field.onChange}
                        invalid={!!errors.ramId}
                        options={ramOptions.map((r) => ({ value: r.id, label: r.label }))}
                      />
                    )}
                  />
                </FormField>

                <FormField label="모니터 주사율" error={errors.monitorHz?.message}>
                  <Controller
                    control={control}
                    name="monitorHz"
                    render={({ field }) => (
                      <ChoiceGroup
                        aria-label="모니터 주사율"
                        value={field.value}
                        onChange={field.onChange}
                        invalid={!!errors.monitorHz}
                        options={monitorChoices}
                      />
                    )}
                  />
                </FormField>
              </>
            )}

            {step === 1 && (
              <FormField label="현재 겪고 있는 증상 (복수 선택)" error={errors.symptoms?.message}>
                <Controller
                  control={control}
                  name="symptoms"
                  render={({ field }) => (
                    <ChoiceGroup
                      multiple
                      aria-label="증상"
                      columns="grid-cols-1 sm:grid-cols-2"
                      value={field.value}
                      onChange={field.onChange}
                      invalid={!!errors.symptoms}
                      options={(Object.keys(PC_SYMPTOM_LABELS) as PcSymptom[]).map((s) => ({
                        value: s,
                        label: PC_SYMPTOM_LABELS[s],
                        description: symptomDescriptions[s],
                      }))}
                    />
                  )}
                />
              </FormField>
            )}

            {step === 2 && (
              <>
                <p className="text-sm text-muted-foreground">
                  마우스·패드 추천을 받으려면 골라 주세요. 건너뛰면 무난한 추천을 보여 드립니다.
                </p>
                <FormField label="손 크기" optional hint="손목 주름 ~ 중지 끝">
                  <Controller
                    control={control}
                    name="gear.handSize"
                    render={({ field }) => (
                      <ChoiceGroup
                        aria-label="손 크기"
                        columns="grid-cols-1 sm:grid-cols-3"
                        value={field.value}
                        onChange={field.onChange}
                        options={(Object.keys(HAND_SIZE_LABELS) as HandSize[]).map((h) => ({ value: h, label: HAND_SIZE_LABELS[h] }))}
                      />
                    )}
                  />
                </FormField>
                <FormField label="그립 방식" optional>
                  <Controller
                    control={control}
                    name="gear.grip"
                    render={({ field }) => (
                      <ChoiceGroup
                        aria-label="그립 방식"
                        columns="grid-cols-3"
                        value={field.value}
                        onChange={field.onChange}
                        options={(Object.keys(GRIP_LABELS) as GripStyle[]).map((g) => ({ value: g, label: GRIP_LABELS[g] }))}
                      />
                    )}
                  />
                </FormField>
                <FormField label="예산대" optional>
                  <Controller
                    control={control}
                    name="gear.budget"
                    render={({ field }) => (
                      <ChoiceGroup
                        aria-label="예산대"
                        columns="grid-cols-1 sm:grid-cols-3"
                        value={field.value}
                        onChange={field.onChange}
                        options={(Object.keys(BUDGET_LABELS) as BudgetTier[]).map((b) => ({ value: b, label: BUDGET_LABELS[b] }))}
                      />
                    )}
                  />
                </FormField>
              </>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-6">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setStep((s) => s - 1)}
                disabled={step === 0}
                className={step === 0 ? "invisible" : undefined}
              >
                <ArrowLeft />
                이전
              </Button>
              <div className="flex gap-2">
                {step === 2 && (
                  <Button type="button" variant="outline" onClick={skipGear} disabled={formState.isSubmitting}>
                    건너뛰고 결과 보기
                  </Button>
                )}
                <Button type="submit" disabled={formState.isSubmitting}>
                  {formState.isSubmitting && <Loader2 className="animate-spin" />}
                  {step < 2 ? "다음" : "진단 결과 보기"}
                  {step < 2 && <ArrowRight />}
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
