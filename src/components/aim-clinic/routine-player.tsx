"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Pause, Play, RotateCcw } from "lucide-react";

import type { Drill } from "@/types";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const mmss = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

/**
 * Drill list with a single countdown timer. Starting a drill runs its timer;
 * when it hits zero the drill is checked off and the next one is selected.
 */
export function RoutinePlayer({ drills }: { drills: Drill[] }) {
  const [active, setActive] = useState(0);
  const [remaining, setRemaining] = useState(drills[0]?.durationSec ?? 0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState<boolean[]>(() => drills.map(() => false));
  const interval = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!running) return;
    interval.current = setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000);
    return () => {
      if (interval.current) clearInterval(interval.current);
    };
  }, [running]);

  // Drill finished: mark done, advance.
  useEffect(() => {
    if (!running || remaining > 0) return;
    setRunning(false);
    setDone((d) => d.map((v, i) => (i === active ? true : v)));
    const nextIdx = active + 1;
    if (nextIdx < drills.length) {
      setActive(nextIdx);
      setRemaining(drills[nextIdx].durationSec);
    }
  }, [remaining, running, active, drills]);

  const select = (i: number) => {
    setRunning(false);
    setActive(i);
    setRemaining(drills[i].durationSec);
  };

  const toggleDone = (i: number) => setDone((d) => d.map((v, j) => (j === i ? !v : v)));
  const completed = done.filter(Boolean).length;
  const current = drills[active];
  const progress = current ? 1 - remaining / current.durationSec : 0;

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_18rem]">
      <ol className="space-y-3">
        {drills.map((d, i) => (
          <li
            key={`${d.id}-${i}`}
            className={cn(
              "rounded-xl border bg-card p-4 transition-colors sm:p-5",
              i === active && "border-silver/50",
              done[i] && "opacity-70"
            )}
          >
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={() => toggleDone(i)}
                aria-pressed={done[i]}
                aria-label={done[i] ? "완료 취소" : "완료로 표시"}
                className={cn(
                  "mt-0.5 grid size-6 shrink-0 cursor-pointer place-items-center rounded-full border font-mono text-xs transition-colors",
                  done[i] ? "border-success bg-success text-background" : "text-muted-foreground hover:border-muted-foreground"
                )}
              >
                {done[i] ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className={cn("font-medium", done[i] && "line-through")}>{d.name}</h4>
                  <Badge variant="secondary">{d.venue}</Badge>
                  <span className="font-mono text-xs text-muted-foreground">{formatDuration(d.durationSec)}</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d.instructions}</p>
                <p className="mt-2 text-xs text-success/90">✓ 성공 기준: {d.successCriteria}</p>
              </div>
              {i !== active && (
                <Button variant="ghost" size="sm" onClick={() => select(i)} className="shrink-0">
                  선택
                </Button>
              )}
            </div>
          </li>
        ))}
      </ol>

      {current && (
        <div className="h-fit rounded-xl border bg-card p-5 lg:sticky lg:top-20" data-share-exclude>
          <p className="label-tactical">타이머 · {active + 1}/{drills.length}</p>
          <p className="mt-2 truncate text-sm font-medium">{current.name}</p>
          <p className="my-4 text-center font-mono text-5xl font-semibold tabular-nums" aria-live="off">
            {mmss(remaining)}
          </p>
          <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-surface-raised">
            <div className="h-full bg-primary transition-[width] duration-1000 ease-linear" style={{ width: `${progress * 100}%` }} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button onClick={() => setRunning((r) => !r)} disabled={remaining === 0}>
              {running ? <Pause /> : <Play />}
              {running ? "일시정지" : "시작"}
            </Button>
            <Button variant="outline" onClick={() => select(active)}>
              <RotateCcw />
              리셋
            </Button>
          </div>
          <p className="mt-4 text-center text-xs text-muted-foreground">
            {completed}/{drills.length} 드릴 완료
            {completed === drills.length && " · 오늘 루틴 끝! 🎯"}
          </p>
        </div>
      )}
    </div>
  );
}
