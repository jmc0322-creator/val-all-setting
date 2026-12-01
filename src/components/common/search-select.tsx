"use client";

import { useId, useMemo, useState } from "react";
import { Check, ChevronsUpDown, Search } from "lucide-react";

import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export type SearchOption = {
  value: string;
  label: string;
  group?: string;
  /** Right-aligned hint, e.g. tier */
  hint?: string;
  keywords?: string[];
};

type Props = {
  options: SearchOption[];
  value: string | undefined;
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  invalid?: boolean;
  id?: string;
};

const norm = (s: string) => s.toLowerCase().replace(/[\s-]/g, "");

/** Searchable dropdown (combobox) for long hardware lists. */
export function SearchSelect({
  options,
  value,
  onChange,
  placeholder = "선택하세요",
  searchPlaceholder = "모델명 검색 (예: 5600, 4060)",
  invalid,
  id,
}: Props) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const [query, setQuery] = useState("");
  const selected = options.find((o) => o.value === value);

  const filtered = useMemo(() => {
    const q = norm(query);
    if (!q) return options;
    return options.filter((o) => [o.label, ...(o.keywords ?? [])].some((k) => norm(k).includes(q)));
  }, [options, query]);

  const groups = useMemo(() => {
    const map = new Map<string, SearchOption[]>();
    for (const o of filtered) {
      const g = o.group ?? "";
      map.set(g, [...(map.get(g) ?? []), o]);
    }
    return [...map.entries()];
  }, [filtered]);

  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setQuery("");
      }}
    >
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-invalid={invalid || undefined}
          className={cn(
            "flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-input bg-background px-3 text-left text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30",
            !selected && "text-muted-foreground",
            invalid && "border-destructive"
          )}
        >
          <span className="truncate">{selected?.label ?? placeholder}</span>
          <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
        <div className="flex items-center gap-2 border-b px-3">
          <Search className="size-4 text-muted-foreground" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
        <div id={listId} role="listbox" className="max-h-72 overflow-y-auto p-1">
          {filtered.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">검색 결과가 없습니다.</p>
          )}
          {groups.map(([group, items]) => (
            <div key={group} className="py-1">
              {group && <p className="label-tactical px-2 py-1.5">{group}</p>}
              {items.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  role="option"
                  aria-selected={o.value === value}
                  onClick={() => {
                    onChange(o.value);
                    setOpen(false);
                    setQuery("");
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-left text-sm hover:bg-surface-raised focus-visible:bg-surface-raised focus-visible:outline-none"
                >
                  <Check className={cn("size-4 shrink-0", o.value === value ? "text-primary" : "opacity-0")} />
                  <span className="flex-1 truncate">{o.label}</span>
                  {o.hint && <span className="font-mono text-xs text-muted-foreground">{o.hint}</span>}
                </button>
              ))}
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
