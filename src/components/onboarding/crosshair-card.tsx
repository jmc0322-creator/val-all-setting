import type { CrosshairPreset } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyButton } from "@/components/common/copy-button";
import { CrosshairPreview } from "@/components/common/crosshair-preview";

export function CrosshairCard({ preset, recommended }: { preset: CrosshairPreset; recommended?: boolean }) {
  return (
    <Card className="min-w-0 gap-4">
      <CardHeader className="gap-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-[15px]">{preset.name}</CardTitle>
          {recommended && <Badge>추천</Badge>}
        </div>
        <p className="text-xs text-muted-foreground">{preset.recommendedFor}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <CrosshairPreview preview={preset.preview} />
        <p className="text-sm leading-relaxed text-muted-foreground">{preset.description}</p>
        <code className="block truncate rounded-md border bg-background px-3 py-2 font-mono text-xs text-muted-foreground" title={preset.code}>
          {preset.code}
        </code>
        <CopyButton text={preset.code} label="조준선 코드 복사" className="w-full" />
      </CardContent>
    </Card>
  );
}
