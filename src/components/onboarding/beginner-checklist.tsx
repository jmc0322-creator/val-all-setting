"use client";

import { RotateCcw } from "lucide-react";

import { beginnerChecklist } from "@/data/settingsPresets";
import { useStoredValue } from "@/hooks/use-stored-value";
import { getChecklist, resetChecklist, setChecklistItem, STORAGE_KEYS, type ChecklistState } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

const EMPTY: ChecklistState = {};
const totalItems = beginnerChecklist.reduce((n, g) => n + g.items.length, 0);

export function BeginnerChecklist() {
  const state = useStoredValue(STORAGE_KEYS.checklist, getChecklist, EMPTY);
  const doneCount = beginnerChecklist.reduce((n, g) => n + g.items.filter((i) => state[i.id]).length, 0);
  const pct = Math.round((doneCount / totalItems) * 100);

  return (
    <div className="rounded-xl border bg-card">
      <div className="flex flex-wrap items-center gap-4 border-b px-5 py-4">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">
            {doneCount} / {totalItems} 완료
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-raised" aria-hidden>
            <div className="h-full rounded-full bg-success transition-[width]" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={resetChecklist} disabled={doneCount === 0}>
          <RotateCcw />
          초기화
        </Button>
      </div>

      <Accordion type="multiple" defaultValue={[beginnerChecklist[0].id]} className="px-5">
        {beginnerChecklist.map((group) => {
          const groupDone = group.items.filter((i) => state[i.id]).length;
          return (
            <AccordionItem key={group.id} value={group.id}>
              <AccordionTrigger>
                <span className="flex flex-1 items-center gap-3">
                  {group.title}
                  <Badge variant={groupDone === group.items.length ? "success" : "outline"}>
                    {groupDone}/{group.items.length}
                  </Badge>
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <ul className="space-y-1">
                  {group.items.map((item) => {
                    const checked = !!state[item.id];
                    const id = `chk-${item.id}`;
                    return (
                      <li key={item.id} className="flex gap-3 rounded-lg px-1 py-2.5">
                        <Checkbox
                          id={id}
                          checked={checked}
                          onCheckedChange={(v) => setChecklistItem(item.id, v === true)}
                          className="mt-0.5"
                        />
                        <label htmlFor={id} className="min-w-0 flex-1 cursor-pointer">
                          <span className={cn("flex flex-wrap items-center gap-2 font-medium", checked && "text-muted-foreground line-through")}>
                            {item.title}
                            {item.important && !checked && <Badge variant="warning">필수</Badge>}
                          </span>
                          <span className="mt-1 block leading-relaxed text-muted-foreground">{item.detail}</span>
                          {item.path && (
                            <span className="mt-1.5 block font-mono text-xs text-muted-foreground/80">{item.path}</span>
                          )}
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
    </div>
  );
}
