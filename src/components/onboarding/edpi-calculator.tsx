"use client";

import { useState } from "react";

import { calcEdpi, cmPer360, describeEdpi } from "@/lib/sensitivity";
import { sensConversions } from "@/data/settingsPresets";
import { convertToValorant } from "@/lib/sensitivity";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const toNum = (s: string) => {
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? n : 0;
};

/** Standalone eDPI / cm-per-360 calculator plus cross-game converter. */
export function EdpiCalculator({ initialDpi = 800, initialSens = 0.35 }: { initialDpi?: number; initialSens?: number }) {
  const [dpi, setDpi] = useState(String(initialDpi));
  const [sens, setSens] = useState(String(initialSens));
  const [game, setGame] = useState(sensConversions[0].game);
  const [otherSens, setOtherSens] = useState("");

  const d = toNum(dpi);
  const s = toNum(sens);
  const edpi = d && s ? calcEdpi(d, s) : 0;
  const converted = convertToValorant(game, toNum(otherSens));

  return (
    <Card>
      <CardHeader>
        <CardTitle>eDPI 계산기</CardTitle>
        <CardDescription>eDPI = 마우스 DPI × 인게임 감도. 프로 평균은 약 250~300입니다.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="calc-dpi">마우스 DPI</Label>
            <Input id="calc-dpi" inputMode="numeric" value={dpi} onChange={(e) => setDpi(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="calc-sens">인게임 감도</Label>
            <Input id="calc-sens" inputMode="decimal" value={sens} onChange={(e) => setSens(e.target.value)} />
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border">
          <div className="bg-background p-3">
            <dt className="text-xs text-muted-foreground">eDPI</dt>
            <dd className="font-mono text-2xl font-semibold">{edpi || "–"}</dd>
          </div>
          <div className="bg-background p-3">
            <dt className="text-xs text-muted-foreground">360° 회전 거리</dt>
            <dd className="font-mono text-2xl font-semibold">
              {edpi ? cmPer360(d, s) : "–"}
              <span className="ml-1 text-sm text-muted-foreground">cm</span>
            </dd>
          </div>
          <div className="col-span-2 bg-background px-3 py-2 text-sm text-muted-foreground">
            {edpi ? describeEdpi(edpi) : "DPI와 감도를 입력하세요."}
          </div>
        </dl>

        <div className="space-y-3 border-t pt-5">
          <p className="text-sm font-medium">다른 게임 감도 변환 (같은 DPI 기준)</p>
          <div className="grid grid-cols-[1fr_7rem] gap-3">
            <select
              aria-label="원래 게임"
              value={game}
              onChange={(e) => setGame(e.target.value)}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30"
            >
              {sensConversions.map((c) => (
                <option key={c.game} value={c.game}>
                  {c.game}
                </option>
              ))}
            </select>
            <Input
              aria-label="원래 게임 감도"
              inputMode="decimal"
              placeholder="감도"
              value={otherSens}
              onChange={(e) => setOtherSens(e.target.value)}
            />
          </div>
          <p className="text-sm text-muted-foreground">
            발로란트 감도:{" "}
            <span className="font-mono text-base font-semibold text-foreground">{converted ?? "–"}</span>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
