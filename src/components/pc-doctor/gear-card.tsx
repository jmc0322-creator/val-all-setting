"use client";

import { Bookmark, ExternalLink } from "lucide-react";

import type { Gear } from "@/types";
import { GRIP_LABELS } from "@/types";
import { formatPriceRange } from "@/lib/format";
import { getBookmarks, STORAGE_KEYS, toggleBookmark, type Bookmark as BookmarkEntry } from "@/lib/storage";
import { useStoredValue } from "@/hooks/use-stored-value";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const EMPTY: BookmarkEntry[] = [];
const readGearBookmarks = () => getBookmarks("gear");

function specLine(g: Gear): string[] {
  switch (g.kind) {
    case "mouse":
      return [
        `${g.weightG}g`,
        `${g.lengthMm}×${g.widthMm}×${g.heightMm}mm`,
        g.shape === "symmetric" ? "대칭형" : "인체공학",
        g.wireless ? "무선" : "유선",
        g.grips.map((x) => GRIP_LABELS[x].replace(" 그립", "")).join("·"),
      ];
    case "mousepad":
      return [{ control: "컨트롤", balanced: "밸런스", speed: "스피드" }[g.surface], { cloth: "천", hybrid: "하이브리드", glass: "유리" }[g.material]];
    case "monitor":
      return [`${g.hz}Hz`, g.panel, `${g.sizeInch}"`, g.resolution];
  }
}

export function GearCard({ gear }: { gear: Gear }) {
  const bookmarks = useStoredValue(STORAGE_KEYS.bookmarks, readGearBookmarks, EMPTY);
  const saved = bookmarks.some((b) => b.id === gear.id);

  return (
    <article className="flex h-full flex-col gap-3 rounded-xl border bg-card p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs text-muted-foreground">{gear.brand}</p>
          <h4 className="font-semibold">{gear.name}</h4>
        </div>
        <button
          type="button"
          onClick={() => toggleBookmark("gear", gear.id)}
          aria-pressed={saved}
          aria-label={saved ? "북마크 해제" : "북마크"}
          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-surface-raised hover:text-foreground"
        >
          <Bookmark className={cn("size-4", saved && "fill-primary text-primary")} />
        </button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {specLine(gear).map((s) => (
          <Badge key={s} variant="secondary" className="font-normal">
            {s}
          </Badge>
        ))}
      </div>
      <p className="flex-1 text-sm leading-relaxed text-muted-foreground">{gear.reason}</p>
      <div className="flex items-center justify-between gap-2 border-t pt-3">
        <span className="font-mono text-sm">{formatPriceRange(gear.price)}</span>
        <Button asChild variant="outline" size="sm">
          <a href={gear.affiliateUrl} target="_blank" rel="sponsored noopener noreferrer">
            가격 보기
            <ExternalLink />
          </a>
        </Button>
      </div>
    </article>
  );
}
