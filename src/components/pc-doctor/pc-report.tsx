"use client";

import { useRef, useState } from "react";
import { AlertTriangle, ArrowUpRight, ExternalLink, RotateCcw, Zap } from "lucide-react";

import { formatPcDiagnosisText, type PcDiagnosisResult, type UpgradePick } from "@/lib/pcDiagnosticEngine";
import { formatPriceRange } from "@/lib/format";
import { cn } from "@/lib/utils";
import { BUDGET_LABELS, type BudgetTier } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SectionHeading } from "@/components/common/section-heading";
import { ShareActions } from "@/components/common/share-actions";
import { severityBgClass, severityTextClass, StatusBadge } from "@/components/common/status-badge";
import { GearCard } from "./gear-card";

const CATEGORY_LABEL = { cpu: "CPU", gpu: "그래픽카드", ram: "램", monitor: "모니터" } as const;
const IMPACT = { high: { label: "효과 큼", variant: "default" }, medium: { label: "효과 보통", variant: "secondary" }, low: { label: "참고", variant: "outline" } } as const;

function LoadBar({ label, value, limiting }: { label: string; value: number; limiting: boolean }) {
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-xs">
        <span className={limiting ? "text-foreground" : "text-muted-foreground"}>
          {label} {limiting && <span className="text-primary">· 한계</span>}
        </span>
        <span className="font-mono text-muted-foreground">{value}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-surface-raised">
        <div
          className={cn("h-full rounded-full", limiting ? "bg-primary" : "bg-muted-foreground/50")}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function UpgradeCard({ pick, top }: { pick: UpgradePick; top?: boolean }) {
  return (
    <article className={cn("flex h-full flex-col gap-3 rounded-xl border bg-card p-5", top && "border-primary/40")}>
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge variant="secondary">{CATEGORY_LABEL[pick.category]}</Badge>
        {top && <Badge>1순위</Badge>}
        {pick.dropIn && <Badge variant="success">메인보드 그대로</Badge>}
      </div>
      <h4 className="font-semibold">{pick.title}</h4>
      {pick.expectedAverage && (
        <p className="text-sm">
          예상 평균 <span className="font-mono font-semibold">{pick.expectedAverage}fps</span>
          <span className="ml-1.5 font-mono text-success">+{pick.gainPercent}%</span>
        </p>
      )}
      <p className="flex-1 text-sm leading-relaxed text-muted-foreground">{pick.reason}</p>
      {pick.requirement && <p className="text-xs text-muted-foreground">⚙ {pick.requirement}</p>}
      <div className="flex items-center justify-between gap-2 border-t pt-3">
        <span className="font-mono text-sm">{formatPriceRange(pick.price)}</span>
        <Button asChild variant="outline" size="sm">
          <a href={pick.affiliateUrl} target="_blank" rel="sponsored noopener noreferrer">
            가격 보기
            <ExternalLink />
          </a>
        </Button>
      </div>
    </article>
  );
}

export function PcReport({ result, onRestart }: { result: PcDiagnosisResult; onRestart: () => void }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [doneTips, setDoneTips] = useState<Record<string, boolean>>({});
  const { fps, bottleneck, parts, input } = result;
  const budgets = (Object.keys(BUDGET_LABELS) as BudgetTier[]).filter((b) => result.upgrades[b].length > 0);

  return (
    <div className="space-y-14">
      {/* ---- Summary card (PNG target) ---- */}
      <section>
        <SectionHeading
          label="진단 결과"
          title="PC 진단 리포트"
          action={
            <div className="flex flex-wrap gap-2">
              <ShareActions text={formatPcDiagnosisText(result)} targetRef={cardRef} fileName="gameros-pc-report" />
              <Button variant="ghost" size="sm" onClick={onRestart}>
                <RotateCcw />
                다시 진단
              </Button>
            </div>
          }
        />
        <div ref={cardRef} className="overflow-hidden rounded-xl border bg-card">
          <div className={cn("h-1", severityBgClass[bottleneck.severity])} />
          <div className="grid gap-8 p-5 sm:p-7 lg:grid-cols-[1fr_1.2fr]">
            <div className="space-y-5">
              <p className="text-xs leading-relaxed text-muted-foreground">
                {parts.cpu.name} · {parts.gpu.name}
                <br />
                {parts.ram.label} · {input.monitorHz}Hz 모니터
              </p>
              <div>
                <p className="label-tactical mb-1">예상 평균 프레임</p>
                <p className="font-mono text-5xl font-semibold tracking-tight">
                  {fps.average}
                  <span className="ml-1 text-lg text-muted-foreground">fps</span>
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  일반 구간 {fps.range[0]}~{fps.range[1]}fps
                </p>
              </div>
              <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border">
                <div className="bg-background p-3">
                  <p className="text-xs text-muted-foreground">교전 최저 (1% Low)</p>
                  <p className={cn("font-mono text-xl font-semibold", fps.onePercentLow >= input.monitorHz ? "text-success" : "text-warning")}>
                    {fps.onePercentLow}fps
                  </p>
                </div>
                <div className="bg-background p-3">
                  <p className="text-xs text-muted-foreground">목표 (주사율)</p>
                  <p className="font-mono text-xl font-semibold">{input.monitorHz}fps</p>
                </div>
              </div>
              <div className="space-y-3">
                <LoadBar label="CPU" value={fps.cpuLoad} limiting={bottleneck.limiter === "cpu"} />
                <LoadBar label="GPU" value={fps.gpuLoad} limiting={bottleneck.limiter === "gpu"} />
              </div>
            </div>

            <div className="space-y-4 lg:border-l lg:pl-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn("text-2xl font-semibold", severityTextClass[bottleneck.severity])}>{bottleneck.label}</span>
                <StatusBadge severity={bottleneck.severity} />
              </div>
              <p className="text-base font-medium">{bottleneck.headline}</p>
              <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground">
                {bottleneck.details.map((d) => (
                  <li key={d} className="flex gap-2">
                    <span className="mt-2 size-1 shrink-0 rounded-full bg-muted-foreground" />
                    {d}
                  </li>
                ))}
              </ul>
              {result.topUpgrade && (
                <div className="rounded-lg border bg-background p-4">
                  <p className="label-tactical mb-1.5 flex items-center gap-1.5">
                    <Zap className="size-3 text-primary" /> 가장 효과적인 다음 단계
                  </p>
                  <p className="font-medium">
                    {result.topUpgrade.title}
                    {result.topUpgrade.gainPercent && (
                      <span className="ml-2 font-mono text-sm text-success">+{result.topUpgrade.gainPercent}%</span>
                    )}
                  </p>
                </div>
              )}
              <p className="text-xs text-muted-foreground/80">
                * 1080p·그래픽 낮음·데스매치 기준 추정치입니다. 실제 프레임은 드라이버·맵·설정에 따라 달라질 수 있습니다.
              </p>
            </div>
          </div>
        </div>

        {result.sideIssues.length > 0 && (
          <ul className="mt-4 space-y-2">
            {result.sideIssues.map((s) => (
              <li key={s} className="flex gap-2 rounded-lg border border-warning/25 bg-warning/5 px-4 py-3 text-sm">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
                <span className="text-muted-foreground">{s}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ---- Optimization ---- */}
      <section>
        <SectionHeading
          label="즉시 적용"
          title="소프트웨어 · 윈도우 최적화 체크리스트"
          description="돈 들이기 전에 먼저 해 보세요. 효과가 큰 순서입니다."
        />
        <ul className="divide-y overflow-hidden rounded-xl border bg-card">
          {result.tips.map((tip) => {
            const id = `tip-${tip.id}`;
            const done = !!doneTips[tip.id];
            return (
              <li key={tip.id} className="flex gap-3 px-5 py-4">
                <Checkbox
                  id={id}
                  checked={done}
                  onCheckedChange={(v) => setDoneTips((s) => ({ ...s, [tip.id]: v === true }))}
                  className="mt-0.5"
                />
                <label htmlFor={id} className="min-w-0 flex-1 cursor-pointer text-sm">
                  <span className={cn("flex flex-wrap items-center gap-2 font-medium", done && "text-muted-foreground line-through")}>
                    {tip.title}
                    <Badge variant={IMPACT[tip.impact].variant}>{IMPACT[tip.impact].label}</Badge>
                  </span>
                  <span className="mt-1 block leading-relaxed text-muted-foreground">{tip.detail}</span>
                  {tip.path && <span className="mt-1.5 block font-mono text-xs text-muted-foreground/80">{tip.path}</span>}
                </label>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ---- Upgrades ---- */}
      <section>
        <SectionHeading
          label="업그레이드"
          title="예산별 업그레이드 추천"
          description="교체 후 예상 프레임 기준, 가성비 순으로 정렬했습니다."
        />
        {budgets.length === 0 ? (
          <p className="rounded-xl border bg-card px-5 py-6 text-sm text-muted-foreground">
            현재 사양에서 발로란트 기준으로 체감할 만한 부품 업그레이드가 없습니다. 지금 PC를 그대로 즐기세요!
          </p>
        ) : (
          <Tabs defaultValue={budgets.includes(result.topUpgrade?.budget as BudgetTier) ? result.topUpgrade!.budget : budgets[0]}>
            <TabsList>
              {budgets.map((b) => (
                <TabsTrigger key={b} value={b}>
                  {BUDGET_LABELS[b]}
                </TabsTrigger>
              ))}
            </TabsList>
            {budgets.map((b) => (
              <TabsContent key={b} value={b}>
                <div className="grid gap-4 md:grid-cols-3">
                  {result.upgrades[b].map((p) => (
                    <UpgradeCard key={p.id} pick={p} top={p.id === result.topUpgrade?.id} />
                  ))}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        )}
      </section>

      {/* ---- Gear ---- */}
      <section>
        <SectionHeading
          label="게이밍 기어"
          title={result.gear.generic ? "무난한 추천 게이밍 기어" : "내 손에 맞는 게이밍 기어"}
          description={
            result.gear.generic
              ? "손 크기·그립·예산을 입력하면 더 정확하게 추천해 드립니다."
              : "손 크기·그립·예산을 기준으로 골랐습니다. 가능하면 매장에서 직접 쥐어 보세요."
          }
        />
        <div className="space-y-8">
          <div>
            <p className="label-tactical mb-3">마우스</p>
            <div className="grid gap-4 md:grid-cols-3">
              {result.gear.mice.map((m) => (
                <GearCard key={m.id} gear={m} />
              ))}
            </div>
          </div>
          <div>
            <p className="label-tactical mb-3">마우스패드{result.gear.monitor ? " · 모니터" : ""}</p>
            <div className="grid gap-4 md:grid-cols-3">
              {result.gear.mousepads.map((p) => (
                <GearCard key={p.id} gear={p} />
              ))}
              {result.gear.monitor && <GearCard gear={result.gear.monitor} />}
            </div>
          </div>
        </div>
        <p className="mt-6 flex items-center gap-1.5 text-xs text-muted-foreground">
          <ArrowUpRight className="size-3.5" />
          일부 링크는 제휴 링크로, 구매 시 운영자에게 수수료가 지급될 수 있습니다. 가격은 참고용 시세입니다.
        </p>
      </section>
    </div>
  );
}
