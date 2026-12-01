import Link from "next/link";

import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-2.5 font-mono text-sm font-semibold", className)}
      aria-label="GAMER.OS 홈"
    >
      <span
        aria-hidden
        className="grid size-7 place-items-center rounded-md border border-border bg-surface-raised"
      >
        <span className="size-2 rounded-[2px] bg-primary transition-transform group-hover:rotate-45" />
      </span>
      <span className="tracking-[0.14em] text-foreground">
        GAMER<span className="text-primary">.</span>OS
      </span>
    </Link>
  );
}
