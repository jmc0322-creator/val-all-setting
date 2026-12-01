"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

import { Button } from "@/components/ui/button";

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to legacy path */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

type Props = Omit<React.ComponentProps<typeof Button>, "onClick"> & {
  text: string;
  label?: string;
  copiedLabel?: string;
};

export function CopyButton({ text, label = "복사", copiedLabel = "복사됨", variant = "outline", size = "sm", ...rest }: Props) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      onClick={async () => {
        const ok = await copyText(text);
        setState(ok ? "copied" : "failed");
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setState("idle"), 1800);
      }}
      aria-live="polite"
      {...rest}
    >
      {state === "copied" ? <Check className="text-success" /> : <Copy />}
      {state === "copied" ? copiedLabel : state === "failed" ? "복사 실패" : label}
    </Button>
  );
}
