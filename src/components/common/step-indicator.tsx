import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

export function StepIndicator({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex items-center gap-2" aria-label="진행 단계">
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex flex-1 items-center gap-2" aria-current={active ? "step" : undefined}>
            <span
              className={cn(
                "grid size-7 shrink-0 place-items-center rounded-full border font-mono text-xs",
                done && "border-success/50 bg-success/10 text-success",
                active && "border-primary bg-primary/10 text-primary",
                !done && !active && "text-muted-foreground"
              )}
            >
              {done ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
            </span>
            <span className={cn("hidden text-sm sm:inline", active ? "text-foreground" : "text-muted-foreground")}>
              {label}
            </span>
            {i < steps.length - 1 && <span className={cn("h-px flex-1", done ? "bg-success/40" : "bg-border")} />}
          </li>
        );
      })}
    </ol>
  );
}
