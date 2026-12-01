"use client";

import { useRef } from "react";
import { ArrowDown, ArrowUp, Minus, PlayCircle, RotateCcw } from "lucide-react";

import { formatAimDiagnosisText, type AimDiagnosisResult } from "@/lib/aimDiagnosticEngine";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeading } from "@/components/common/section-heading";
import { ShareActions } from "@/components/common/share-actions";
import { RoutinePlayer } from "./routine-player";

const DIRECTION = {
  down: { Icon: ArrowDown, label: "감도 낮추기", cls: "text-warning" },
  up: { Icon: ArrowUp, label: "감도 올리기", cls: "text-success" },
  keep: { Icon: Minus, label: "현재 감도 유지", cls: "text-foreground" },
} as const;

export function AimReport({ result, onRestart }: { result: AimDiagnosisResult; onRestart: () => void }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const s = result.sensitivity;
  const dir = DIRECTION[s.direction];

  return (
    <div className="space-y-14">
      <section>
        <SectionHeading
          label="처방 리포트"
          title="에임·교전 약점 처방"
          action={
            <div className="flex flex-wrap gap-2">
              <ShareActions text={formatAimDiagnosisText(result)} targetRef={cardRef} fileName="gameros-aim-report" />
              <Button variant="ghost" size="sm" onClick={onRestart}>
                <RotateCcw />
                다시 진단
              </Button>
            </div>
          }
        />

        {/* PNG target: compact result card */}
        <div ref={cardRef} className="overflow-hidden rounded-xl border bg-card">
          <div className="h-1 bg-primary" />
          <div className="grid gap-8 p-5 sm:p-7 lg:grid-cols-[1.3fr_1fr]">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">{result.rankLabel}</Badge>
                <Badge variant="secondary">주력 {result.weaponLabel}</Badge>
                <Badge variant="secondary">하루 {result.input.minutes}분</Badge>
              </div>
              <div>
                <p className="label-tactical mb-1">핵심 약점</p>
                <p className="text-3xl font-semibold tracking-tight">{result.primary.name}</p>
                {result.secondary && (
                  <p className="mt-1 text-sm text-muted-foreground">보조 과제: {result.secondary.name}</p>
                )}
              </div>
              <p className="leading-relaxed text-muted-foreground">{result.summary}</p>
            </div>
            <div className="space-y-4 lg:border-l lg:pl-8">
              <div>
                <p className="label-tactical mb-2">감도 처방</p>
                <p className={cn("flex items-center gap-2 text-xl font-semibold", dir.cls)}>
                  <dir.Icon className="size-5" />
                  {dir.label}
                  {s.changePercent !== 0 && (
                    <span className="font-mono text-base">
                      ({s.changePercent > 0 ? "+" : ""}
                      {s.changePercent}%)
                    </span>
                  )}
                </p>
              </div>
              {s.current && (
                <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border text-sm">
                  <div className="bg-background p-3">
                    <p className="text-xs text-muted-foreground">현재</p>
                    <p className="font-mono text-lg font-semibold">{s.current.sens}</p>
                    <p className="text-xs text-muted-foreground">eDPI {s.current.edpi} · {s.current.cm360}cm</p>
                  </div>
                  <div className="bg-background p-3">
                    <p className="text-xs text-muted-foreground">추천</p>
                    <p className="font-mono text-lg font-semibold text-primary">{s.suggested?.sens ?? s.current.sens}</p>
                    <p className="text-xs text-muted-foreground">
                      eDPI {s.suggested?.edpi ?? s.current.edpi} · {s.suggested?.cm360 ?? s.current.cm360}cm
                    </p>
                  </div>
                </div>
              )}
              <p className="text-sm leading-relaxed text-muted-foreground">{s.guide}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>교정 원리</CardTitle>
            <CardDescription>왜 지는지 알면 연습 효율이 달라집니다.</CardDescription>
          </CardHeader>
          <CardContent>
            <ol className="space-y-3 text-sm leading-relaxed">
              {result.principle.map((p, i) => (
                <li key={p} className="flex gap-3">
                  <span className="font-mono text-xs text-primary">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-muted-foreground">{p}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>내 상황 맞춤 팁</CardTitle>
            <CardDescription>
              {result.rankLabel} · {result.weaponLabel} 기준
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-sm leading-relaxed text-muted-foreground">
              {result.contextTips.map((t) => (
                <li key={t} className="flex gap-2">
                  <span className="mt-2 size-1 shrink-0 rounded-full bg-primary" />
                  {t}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </section>

      <section>
        <SectionHeading
          label="오늘의 루틴"
          title={`${result.input.minutes}분 워밍업 · 교정 드릴`}
          description="타이머를 시작하면 시간이 끝날 때 자동으로 다음 드릴로 넘어갑니다."
        />
        <RoutinePlayer key={result.primary.id + result.input.minutes} drills={result.routine.drills} />
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <Card>
          <CardHeader>
            <CardTitle>핵심 학습 포인트</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2.5 text-sm">
              {result.learningPoints.map((p) => (
                <li key={p} className="flex gap-2">
                  <span className="text-primary">▸</span>
                  {p}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <div className="grid gap-4 sm:grid-cols-2">
          {result.videos.map((v) => (
            <div key={v.title} className="overflow-hidden rounded-xl border bg-card">
              {v.youtubeId ? (
                <iframe
                  className="aspect-video w-full"
                  src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}`}
                  title={v.title}
                  loading="lazy"
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="bg-grid grid aspect-video place-items-center bg-background text-muted-foreground">
                  <span className="flex flex-col items-center gap-2 text-xs">
                    <PlayCircle className="size-8" />
                    영상 준비 중
                  </span>
                </div>
              )}
              <div className="p-4">
                <p className="text-sm font-medium">{v.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{v.note}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
