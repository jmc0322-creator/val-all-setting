"use client";

import { useRef, useState } from "react";
import { Controller, useForm, useWatch, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Info, Sparkles } from "lucide-react";

import { sensConversions } from "@/data/settingsPresets";
import { onboardingSchema, type OnboardingFormValues } from "@/lib/schemas/onboarding";
import type { OnboardingResult } from "@/lib/settingsEngine";
import { onboardingService } from "@/services/onboarding";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ChoiceGroup } from "@/components/common/choice-group";
import { FormField } from "@/components/common/form-field";
import { SectionHeading } from "@/components/common/section-heading";
import { ShareActions } from "@/components/common/share-actions";
import { CrosshairCard } from "./crosshair-card";
import { EdpiCalculator } from "./edpi-calculator";

/** Raw form shape (before Zod parsing). */
type FormInput = {
  monitorHz?: 60 | 144 | 240 | 360;
  dpi?: 400 | 800 | 1600;
  experience?: "new" | "fps-veteran";
  previousGame?: { game: string; sens?: number };
};

function formatResultText(r: OnboardingResult) {
  return [
    "[GAMER.OS 입문 세팅]",
    `${r.input.monitorHz}Hz · ${r.input.dpi} DPI`,
    `감도 ${r.sensitivity.sens} (eDPI ${r.sensitivity.edpi}, 360° ${r.sensitivity.cm360}cm)`,
    `그래픽 프리셋: ${r.graphics.name}`,
    `조준선: ${r.crosshairs[0].code}`,
  ].join("\n");
}

export function SettingGenerator() {
  const [result, setResult] = useState<OnboardingResult | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const { control, handleSubmit, formState, setValue } = useForm<FormInput, unknown, OnboardingFormValues>({
    resolver: zodResolver(onboardingSchema) as unknown as Resolver<FormInput, unknown, OnboardingFormValues>,
    defaultValues: { monitorHz: undefined, dpi: undefined, experience: undefined },
  });
  const experience = useWatch({ control, name: "experience" });
  const errors = formState.errors;

  const onSubmit = handleSubmit(async (values) => {
    const r = await onboardingService.generate(values);
    setResult(r);
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  });

  return (
    <div className="space-y-12">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="size-4 text-primary" />
            인터랙티브 초기 세팅 생성기
          </CardTitle>
          <CardDescription>3가지만 고르면 그래픽 설정표, 추천 감도, 조준선 코드를 만들어 드립니다.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-7" noValidate>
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
                    options={[
                      { value: 60, label: "60Hz", description: "일반 모니터" },
                      { value: 144, label: "144Hz", description: "게이밍 입문" },
                      { value: 240, label: "240Hz", description: "경쟁전 표준" },
                      { value: 360, label: "360Hz", description: "고티어" },
                    ]}
                  />
                )}
              />
            </FormField>

            <FormField label="마우스 DPI" hint="마우스 소프트웨어나 바닥 스티커에서 확인" error={errors.dpi?.message}>
              <Controller
                control={control}
                name="dpi"
                render={({ field }) => (
                  <ChoiceGroup
                    aria-label="마우스 DPI"
                    columns="grid-cols-3"
                    value={field.value}
                    onChange={field.onChange}
                    invalid={!!errors.dpi}
                    options={[
                      { value: 400, label: "400" },
                      { value: 800, label: "800", description: "가장 흔함" },
                      { value: 1600, label: "1600" },
                    ]}
                  />
                )}
              />
            </FormField>

            <FormField label="게임 경험" error={errors.experience?.message}>
              <Controller
                control={control}
                name="experience"
                render={({ field }) => (
                  <ChoiceGroup
                    aria-label="게임 경험"
                    columns="grid-cols-1 sm:grid-cols-2"
                    value={field.value}
                    onChange={(v) => {
                      field.onChange(v);
                      if (v === "new") setValue("previousGame", undefined);
                    }}
                    invalid={!!errors.experience}
                    options={[
                      { value: "new", label: "FPS 처음", description: "기본 추천 감도로 시작" },
                      { value: "fps-veteran", label: "타 FPS 경험 있음", description: "기존 감도를 변환할 수 있어요" },
                    ]}
                  />
                )}
              />
            </FormField>

            {experience === "fps-veteran" && (
              <FormField
                label="이전 게임 감도 가져오기"
                optional
                hint="같은 DPI 기준"
                error={errors.previousGame?.sens?.message ?? errors.previousGame?.message}
              >
                <div className="grid grid-cols-[1fr_7rem] gap-3">
                  <Controller
                    control={control}
                    name="previousGame.game"
                    defaultValue={sensConversions[0].game}
                    render={({ field }) => (
                      <select
                        aria-label="이전 게임"
                        {...field}
                        className="h-10 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30"
                      >
                        {sensConversions.map((c) => (
                          <option key={c.game} value={c.game}>
                            {c.game}
                          </option>
                        ))}
                      </select>
                    )}
                  />
                  <Controller
                    control={control}
                    name="previousGame.sens"
                    render={({ field }) => (
                      <Input
                        aria-label="이전 게임 감도"
                        inputMode="decimal"
                        placeholder="예: 1.2"
                        value={field.value ?? ""}
                        onChange={(e) => field.onChange(e.target.value === "" ? undefined : Number(e.target.value))}
                      />
                    )}
                  />
                </div>
              </FormField>
            )}

            <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={formState.isSubmitting}>
              내 세팅 생성하기
            </Button>
          </form>
        </CardContent>
      </Card>

      {result && (
        <div ref={resultRef} className="scroll-mt-20 space-y-12">
          <section>
            <SectionHeading
              label="결과"
              title="내 추천 세팅"
              action={<ShareActions text={formatResultText(result)} targetRef={cardRef} fileName="gameros-onboarding" />}
            />
            <div ref={cardRef} className="grid gap-4 rounded-xl md:grid-cols-3">
              <Card className="md:col-span-1">
                <CardHeader>
                  <CardDescription>추천 인게임 감도</CardDescription>
                  <CardTitle className="font-mono text-4xl">{result.sensitivity.sens}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <dl className="grid grid-cols-2 gap-2">
                    <div className="rounded-md bg-background p-2.5">
                      <dt className="text-xs text-muted-foreground">eDPI</dt>
                      <dd className="font-mono font-semibold">{result.sensitivity.edpi}</dd>
                    </div>
                    <div className="rounded-md bg-background p-2.5">
                      <dt className="text-xs text-muted-foreground">360° 회전</dt>
                      <dd className="font-mono font-semibold">{result.sensitivity.cm360}cm</dd>
                    </div>
                  </dl>
                  <p className="text-muted-foreground">
                    조정 범위: {result.sensitivity.range.sens[0]} ~ {result.sensitivity.range.sens[1]} (eDPI{" "}
                    {result.sensitivity.range.edpi[0]}~{result.sensitivity.range.edpi[1]})
                  </p>
                  {result.sensitivity.source === "converted" && (
                    <p className="text-xs text-success">이전 게임 감도에서 변환한 값입니다.</p>
                  )}
                </CardContent>
              </Card>
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardDescription>그래픽 프리셋</CardDescription>
                  <CardTitle>{result.graphics.name}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <p className="leading-relaxed text-muted-foreground">{result.graphics.summary}</p>
                  <p className="leading-relaxed text-muted-foreground">{result.sensitivity.advice}</p>
                  <p>
                    목표 프레임: <span className="font-mono font-semibold">{result.frameTarget}fps 이상</span>
                  </p>
                </CardContent>
              </Card>
            </div>
            {result.notes.length > 0 && (
              <ul className="mt-4 space-y-2">
                {result.notes.map((n) => (
                  <li key={n} className="flex gap-2 rounded-lg border border-warning/25 bg-warning/5 px-4 py-3 text-sm">
                    <Info className="mt-0.5 size-4 shrink-0 text-warning" />
                    <span className="text-muted-foreground">{n}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <SectionHeading
              label="그래픽"
              title="권장 인게임 그래픽 설정표"
              description="설정 > 비디오 메뉴에서 위에서부터 순서대로 맞추세요."
            />
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full text-sm">
                <thead className="bg-card text-left">
                  <tr>
                    <th className="px-4 py-3 font-medium">항목</th>
                    <th className="px-4 py-3 font-medium">권장값</th>
                    <th className="hidden px-4 py-3 font-medium md:table-cell">이유</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {result.graphics.settings.map((s) => (
                    <tr key={s.label} className="align-top">
                      <td className="px-4 py-3 text-muted-foreground">
                        {s.label}
                        <span className="mt-1 block text-xs md:hidden">{s.why}</span>
                      </td>
                      <td className="px-4 py-3 font-medium md:whitespace-nowrap">{s.value}</td>
                      <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">{s.why}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <SectionHeading
              label="조준선"
              title="입문자용 조준선 코드 3종"
              description="설정 > 조준선 > 프로필 옆 가져오기 버튼에 붙여 넣으세요."
            />
            <div className="grid gap-4 md:grid-cols-3">
              {result.crosshairs.map((c, i) => (
                <CrosshairCard key={c.id} preset={c} recommended={i === 0} />
              ))}
            </div>
          </section>

          <section>
            <SectionHeading label="계산기" title="감도 미세 조정" description="추천값에서 출발해 직접 바꿔 보세요." />
            <div className="max-w-xl">
              <EdpiCalculator
                key={`${result.sensitivity.dpi}-${result.sensitivity.sens}`}
                initialDpi={result.sensitivity.dpi}
                initialSens={result.sensitivity.sens}
              />
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
