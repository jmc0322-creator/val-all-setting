import type { CrosshairPreset } from "@/types";
import { cn } from "@/lib/utils";

/**
 * Approximate SVG rendering of a VALORANT crosshair over a mock scene so the
 * user can compare presets. Units are in game "pixels" scaled ×2.
 */
export function CrosshairPreview({ preview, className }: { preview: CrosshairPreset["preview"]; className?: string }) {
  const S = 2; // scale factor
  const c = 60; // center of 120×120 viewBox
  const { color, outline, centerDot, dotSize, innerLines, innerLength, innerThickness, innerOffset } = preview;
  const t = innerThickness * S;
  const len = innerLength * S;
  const off = innerOffset * S;
  const stroke = outline ? { stroke: "#000", strokeWidth: 1.5, paintOrder: "stroke" as const } : {};

  const lines = innerLines
    ? [
        { x: c - t / 2, y: c - off - len, w: t, h: len }, // top
        { x: c - t / 2, y: c + off, w: t, h: len }, // bottom
        { x: c - off - len, y: c - t / 2, w: len, h: t }, // left
        { x: c + off, y: c - t / 2, w: len, h: t }, // right
      ]
    : [];

  return (
    <svg
      viewBox="0 0 120 120"
      role="img"
      aria-label="조준선 미리보기"
      className={cn("aspect-square w-full rounded-lg border", className)}
    >
      <defs>
        <linearGradient id="scene" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a9bb0" />
          <stop offset="0.55" stopColor="#c9b79c" />
          <stop offset="0.55" stopColor="#6b5d4f" />
          <stop offset="1" stopColor="#3d342c" />
        </linearGradient>
      </defs>
      <rect width="120" height="120" fill="url(#scene)" />
      {/* simple wall + box to check contrast */}
      <rect x="0" y="40" width="38" height="40" fill="#d8cfc0" />
      <rect x="84" y="50" width="36" height="30" fill="#2b2f36" />
      {lines.map((l, i) => (
        <rect key={i} x={l.x} y={l.y} width={l.w} height={l.h} fill={color} {...stroke} />
      ))}
      {centerDot && <rect x={c - (dotSize * S) / 2} y={c - (dotSize * S) / 2} width={dotSize * S} height={dotSize * S} fill={color} {...stroke} />}
    </svg>
  );
}
