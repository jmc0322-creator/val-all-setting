/** 150 → "2분 30초", 120 → "2분", 45 → "45초" */
export function formatDuration(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = Math.round(totalSec % 60);
  if (m === 0) return `${s}초`;
  return s ? `${m}분 ${s}초` : `${m}분`;
}

/** 170000 → "17만원", 1650000 → "165만원" */
export function formatKrw(n: number): string {
  if (n >= 10000) return `${Math.round(n / 10000).toLocaleString("ko-KR")}만원`;
  return `${n.toLocaleString("ko-KR")}원`;
}

export function formatPriceRange(r: { min: number; max: number }): string {
  return `${formatKrw(r.min)} ~ ${formatKrw(r.max)}`;
}
