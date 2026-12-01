"use client";

import { useRef, useState } from "react";
import { Controller, useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";

import { practiceMinuteOptions, ranks, weaknessProfiles, weapons } from "@/data/aimRoutines";
import type { AimDiagnosisResult, AimTendency } from "@/lib/aimDiagnosticEngine";
import { aimDiagnosisSchema, type AimDiagnosisFormValues } from "@/lib/schemas";
import { diagnosticsService } from "@/services";
import type { PracticeMinutes, Rank, WeaknessId, WeaponId } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ChoiceGroup } from "@/components/common/choice-group";
import { FormField } from "@/components/common/form-field";
import { AimReport } from "./aim-report";

type FormInput = {
  rank?: Rank;
  weapon?: WeaponId;
  primaryWeakness?: WeaknessId;
  secondaryWeakness?: WeaknessId;
  minutes?: PracticeMinutes;
  tendency?: AimTendency;
  currentDpi?: number;
  currentSens?: number;
};

const weaknessOptions = weaknessProfiles.map((w) => ({ value: w.id, label: w.name, description: w.symptom }));

const numberOrUndefined = (v: string) => (v.trim() === "" ? undefined : Number(v));

function Question({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <div className="flex gap-4">
      <span className="mt-0.5 font-mono text-xs text-primary">Q{n}</span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function AimSurvey() {
  const [result, setResult] = useState<AimDiagnosisResult | null>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const { control, handleSubmit, formState, watch } = useForm<FormInput, unknown, AimDiagnosisFormValues>({
    resolver: zodResolver(aimDiagnosisSchema) as unknown as Resolver<FormInput, unknown, AimDiagnosisFormValues>,
    defaultValues: {},
  });
  const errors = formState.errors;
  const primary = watch("primaryWeakness");

  const scrollTop = () => requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));

  const onSubmit = handleSubmit(async (values) => {
    const secondaryWeakness = values.secondaryWeakness === values.primaryWeakness ? undefined : values.secondaryWeakness;
    setResult(await diagnosticsService.runAim({ ...values, secondaryWeakness }));
    scrollTop();
  });

  if (result) {
    return (
      <div ref={topRef} className="scroll-mt-20">
        <AimReport
          result={result}
          onRestart={() => {
            setResult(null);
            scrollTop();
          }}
        />
      </div>
    );
  }

  return (
    <div ref={topRef} className="mx-auto max-w-3xl scroll-mt-20">
      <Card>
        <CardContent>
          <form onSubmit={onSubmit} noValidate className="space-y-9">
            <Question n={1}>
              <FormField label="현재 티어" error={errors.rank?.message}>
                <Controller
                  control={control}
                  name="rank"
                  render={({ field }) => (
                    <ChoiceGroup
                      aria-label="현재 티어"
                      columns="grid-cols-3 sm:grid-cols-5"
                      value={field.value}
                      onChange={field.onChange}
                      invalid={!!errors.rank}
                      options={ranks.map((r) => ({ value: r.id, label: r.label }))}
                    />
                  )}
                />
              </FormField>
            </Question>

            <Question n={2}>
              <FormField label="주력 무기" error={errors.weapon?.message}>
                <Controller
                  control={control}
                  name="weapon"
                  render={({ field }) => (
                    <ChoiceGroup
                      aria-label="주력 무기"
                      columns="grid-cols-2 sm:grid-cols-3"
                      value={field.value}
                      onChange={field.onChange}
                      invalid={!!errors.weapon}
                      options={weapons.map((w) => ({ value: w.id, label: w.label }))}
                    />
                  )}
                />
              </FormField>
            </Question>

            <Question n={3}>
              <FormField label="가장 자주 지는 교전 패턴" error={errors.primaryWeakness?.message}>
                <Controller
                  control={control}
                  name="primaryWeakness"
                  render={({ field }) => (
                    <ChoiceGroup
                      aria-label="가장 자주 지는 교전 패턴"
                      columns="grid-cols-1 sm:grid-cols-2"
                      value={field.value}
                      onChange={field.onChange}
                      invalid={!!errors.primaryWeakness}
                      options={weaknessOptions}
                    />
                  )}
                />
              </FormField>
            </Question>

            <Question n={4}>
              <FormField label="두 번째로 자주 겪는 패턴" optional>
                <Controller
                  control={control}
                  name="secondaryWeakness"
                  render={({ field }) => (
                    <ChoiceGroup
                      aria-label="두 번째 패턴"
                      columns="grid-cols-2 sm:grid-cols-3"
                      value={field.value}
                      onChange={(v) => field.onChange(field.value === v ? undefined : v)}
                      options={weaknessProfiles
                        .filter((w) => w.id !== primary)
                        .map((w) => ({ value: w.id, label: w.name }))}
                    />
                  )}
                />
              </FormField>
            </Question>

            <Question n={5}>
              <FormField label="조준이 주로 어떻게 빗나가나요?" error={errors.tendency?.message}>
                <Controller
                  control={control}
                  name="tendency"
                  render={({ field }) => (
                    <ChoiceGroup
                      aria-label="조준 경향"
                      columns="grid-cols-1 sm:grid-cols-3"
                      value={field.value}
                      onChange={field.onChange}
                      invalid={!!errors.tendency}
                      options={[
                        { value: "over", label: "지나친다", description: "과조준" },
                        { value: "under", label: "덜 간다", description: "미조준" },
                        { value: "unsure", label: "잘 모르겠다" },
                      ]}
                    />
                  )}
                />
              </FormField>
            </Question>

            <Question n={6}>
              <FormField label="하루 투자 가능 시간" error={errors.minutes?.message}>
                <Controller
                  control={control}
                  name="minutes"
                  render={({ field }) => (
                    <ChoiceGroup
                      aria-label="하루 투자 가능 시간"
                      columns="grid-cols-3"
                      value={field.value}
                      onChange={field.onChange}
                      invalid={!!errors.minutes}
                      options={practiceMinuteOptions.map((m) => ({ value: m, label: `${m}분` }))}
                    />
                  )}
                />
              </FormField>
            </Question>

            <div className="rounded-lg border border-dashed p-4">
              <FormField
                label="현재 DPI · 감도"
                optional
                hint="입력하면 구체적인 감도 수치를 드려요"
                error={errors.currentSens?.message ?? errors.currentDpi?.message}
              >
                <div className="grid grid-cols-2 gap-3">
                  <Controller
                    control={control}
                    name="currentDpi"
                    render={({ field }) => (
                      <Input
                        aria-label="현재 DPI"
                        inputMode="numeric"
                        placeholder="DPI (예: 800)"
                        value={field.value ?? ""}
                        onChange={(e) => field.onChange(numberOrUndefined(e.target.value))}
                      />
                    )}
                  />
                  <Controller
                    control={control}
                    name="currentSens"
                    render={({ field }) => (
                      <Input
                        aria-label="현재 감도"
                        inputMode="decimal"
                        placeholder="감도 (예: 0.35)"
                        value={field.value ?? ""}
                        onChange={(e) => field.onChange(numberOrUndefined(e.target.value))}
                      />
                    )}
                  />
                </div>
              </FormField>
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={formState.isSubmitting}>
              {formState.isSubmitting && <Loader2 className="animate-spin" />}
              맞춤 처방 받기
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
