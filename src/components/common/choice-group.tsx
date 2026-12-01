"use client";

import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

export type ChoiceOption<T extends string | number> = {
  value: T;
  label: string;
  description?: string;
};

type BaseProps<T extends string | number> = {
  options: ChoiceOption<T>[];
  /** Tailwind grid-cols classes, e.g. "grid-cols-2 sm:grid-cols-4" */
  columns?: string;
  invalid?: boolean;
  "aria-label"?: string;
  className?: string;
};

type SingleProps<T extends string | number> = BaseProps<T> & {
  multiple?: false;
  value: T | undefined;
  onChange: (value: T) => void;
};

type MultiProps<T extends string | number> = BaseProps<T> & {
  multiple: true;
  value: T[];
  onChange: (value: T[]) => void;
};

/** Card-style radio / checkbox group used across the diagnosis forms. */
export function ChoiceGroup<T extends string | number>(props: SingleProps<T> | MultiProps<T>) {
  const { options, columns = "grid-cols-2 sm:grid-cols-4", invalid, className } = props;

  const isSelected = (v: T) => (props.multiple ? props.value.includes(v) : props.value === v);

  const toggle = (v: T) => {
    if (props.multiple) {
      props.onChange(isSelected(v) ? props.value.filter((x) => x !== v) : [...props.value, v]);
    } else {
      props.onChange(v);
    }
  };

  return (
    <div
      role={props.multiple ? "group" : "radiogroup"}
      aria-label={props["aria-label"]}
      aria-invalid={invalid || undefined}
      className={cn("grid gap-2", columns, className)}
    >
      {options.map((opt) => {
        const selected = isSelected(opt.value);
        return (
          <button
            key={String(opt.value)}
            type="button"
            role={props.multiple ? "checkbox" : "radio"}
            aria-checked={selected}
            onClick={() => toggle(opt.value)}
            className={cn(
              "relative flex min-h-12 cursor-pointer flex-col items-start justify-center gap-0.5 rounded-lg border bg-background px-3.5 py-2.5 text-left transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
              selected
                ? "border-silver/70 bg-surface-raised text-foreground"
                : "text-muted-foreground hover:border-muted-foreground/40 hover:text-foreground",
              invalid && !selected && "border-destructive/50"
            )}
          >
            <span className="pr-5 text-sm font-medium">{opt.label}</span>
            {opt.description && <span className="text-xs text-muted-foreground">{opt.description}</span>}
            {selected && <Check className="absolute top-2.5 right-2.5 size-3.5 text-primary" strokeWidth={3} />}
          </button>
        );
      })}
    </div>
  );
}
