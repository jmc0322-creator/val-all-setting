import type { Metadata } from "next";
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = { title: "디자인 시스템", robots: { index: false } };

const swatches = [
  { name: "Background", token: "bg-background", hex: "#0B0D10" },
  { name: "Surface / Card", token: "bg-card", hex: "#13161B" },
  { name: "Surface Raised", token: "bg-surface-raised", hex: "#1A1E25" },
  { name: "Border", token: "bg-border", hex: "#232730" },
  { name: "Primary Accent", token: "bg-primary", hex: "#FF4655" },
  { name: "Silver", token: "bg-silver", hex: "#E2E8F0" },
  { name: "Success / 양호", token: "bg-success", hex: "#22C55E" },
  { name: "Warning / 주의", token: "bg-warning", hex: "#F59E0B" },
  { name: "Danger / 병목", token: "bg-danger", hex: "#EF4444" },
];

export default function StyleguidePage() {
  return (
    <>
      <PageHeader
        code="DEV"
        eyebrow="DESIGN SYSTEM"
        title="디자인 시스템"
        description="다크 인더스트리얼 / 택티컬 토큰과 기본 컴포넌트 미리보기입니다. 개발 참고용 페이지입니다."
      />
      <div className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6">
        <section className="space-y-4">
          <p className="label-tactical">Color tokens</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {swatches.map((s) => (
              <div key={s.token} className="overflow-hidden rounded-lg border">
                <div className={`h-16 ${s.token}`} />
                <div className="space-y-0.5 bg-card p-3">
                  <p className="text-sm font-medium">{s.name}</p>
                  <p className="font-mono text-xs text-muted-foreground">{s.hex}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <Separator />

        <section className="space-y-4">
          <p className="label-tactical">Buttons</p>
          <div className="flex flex-wrap gap-3">
            <Button>Primary CTA</Button>
            <Button variant="silver">Silver</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="link">Link</Button>
            <Button disabled>Disabled</Button>
          </div>
        </section>

        <section className="space-y-4">
          <p className="label-tactical">Status badges</p>
          <div className="flex flex-wrap gap-2">
            <Badge variant="success"><CheckCircle2 />균형 양호</Badge>
            <Badge variant="warning"><AlertTriangle />주의</Badge>
            <Badge variant="danger"><XCircle />GPU 병목</Badge>
            <Badge>강조</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="outline">Outline</Badge>
          </div>
        </section>

        <section className="space-y-4">
          <p className="label-tactical">Cards</p>
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>예상 프레임</CardTitle>
                <CardDescription>1080p · 경쟁 설정 기준</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="font-mono text-3xl font-semibold">
                  280<span className="text-base text-muted-foreground">–340 FPS</span>
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>병목 판별</CardTitle>
                <CardDescription>CPU 사용률 대비 GPU 여유</CardDescription>
              </CardHeader>
              <CardContent>
                <Badge variant="danger">CPU 병목</Badge>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>eDPI</CardTitle>
                <CardDescription>800 DPI × 0.35</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="font-mono text-3xl font-semibold">280</p>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </>
  );
}
