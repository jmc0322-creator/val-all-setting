"use client";

import { useState, type RefObject } from "react";
import { Download, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "./copy-button";

type Props = {
  text: string;
  /** Element captured as PNG. */
  targetRef: RefObject<HTMLElement | null>;
  fileName: string;
};

/** "텍스트 복사" + "PNG 저장" pair for result cards. */
export function ShareActions({ text, targetRef, fileName }: Props) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);

  const savePng = async () => {
    if (!targetRef.current) return;
    setSaving(true);
    setError(false);
    try {
      const { toPng } = await import("html-to-image");
      const dataUrl = await toPng(targetRef.current, {
        pixelRatio: 2,
        backgroundColor: "#0B0D10",
        cacheBust: true,
        // Elements marked data-share-exclude (e.g. these buttons) are skipped.
        filter: (node) => !(node instanceof HTMLElement && node.dataset.shareExclude !== undefined),
      });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `${fileName}.png`;
      a.click();
    } catch {
      setError(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2" data-share-exclude>
      <CopyButton text={text} label="결과 텍스트 복사" />
      <Button type="button" variant="outline" size="sm" onClick={savePng} disabled={saving}>
        {saving ? <Loader2 className="animate-spin" /> : <Download />}
        PNG로 저장
      </Button>
      {error && <span className="text-xs text-destructive">이미지 저장에 실패했습니다.</span>}
    </div>
  );
}
