"use client";

import Link from "next/link";
import { Clock, Compass, Cpu, Crosshair } from "lucide-react";

import { useStoredValue } from "@/hooks/use-stored-value";
import { getHistory, STORAGE_KEYS, type DiagnosisKind, type HistoryEntry } from "@/lib/storage";

const META: Record<DiagnosisKind, { label: string; href: string; Icon: typeof Cpu }> = {
  pc: { label: "PC 진단", href: "/pc-doctor", Icon: Cpu },
  aim: { label: "에임 처방", href: "/aim-clinic", Icon: Crosshair },
  onboarding: { label: "입문 세팅", href: "/onboarding", Icon: Compass },
};

const EMPTY: HistoryEntry[] = [];
const readRecent = () => getHistory().slice(0, 4);

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("ko-KR", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });

/** Last few diagnoses saved in this browser. Renders nothing when empty. */
export function RecentHistory() {
  const history = useStoredValue(STORAGE_KEYS.history, readRecent, EMPTY);
  if (history.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 pb-4 sm:px-6">
      <div className="rounded-xl border bg-card/60 p-4 sm:p-5">
        <p className="label-tactical mb-3 flex items-center gap-2">
          <Clock className="size-3.5" /> 최근 진단 이력
        </p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {history.map((h) => {
            const { label, href, Icon } = META[h.kind];
            return (
              <li key={h.id}>
                <Link
                  href={href}
                  className="flex items-center gap-3 rounded-lg border bg-background px-3 py-2.5 text-sm transition-colors hover:border-muted-foreground/40"
                >
                  <Icon className="size-4 text-muted-foreground" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{h.title}</span>
                    <span className="text-xs text-muted-foreground">
                      {label} · {formatDate(h.createdAt)}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
