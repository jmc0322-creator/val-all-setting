"use client";

import { useState } from "react";

import { Input } from "@/components/ui/input";

type Props = Omit<React.ComponentProps<typeof Input>, "value" | "onChange" | "type"> & {
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  /** Allow a decimal point (sensitivity). Integers only when false (DPI). */
  decimal?: boolean;
};

/** Keep only digits and, for decimals, a single "." ("," is treated as "."). */
function sanitize(raw: string, decimal: boolean) {
  const s = raw.replace(",", ".");
  if (!decimal) return s.replace(/\D/g, "");
  const cleaned = s.replace(/[^\d.]/g, "");
  const dot = cleaned.indexOf(".");
  return dot === -1 ? cleaned : cleaned.slice(0, dot + 1) + cleaned.slice(dot + 1).replace(/\./g, "");
}

/**
 * Numeric text field for React Hook Form.
 *
 * Keeps the raw text locally so in-progress values like "0." or "0.0" stay
 * visible while typing (converting each keystroke to a number would turn
 * "0." back into "0" and make decimals impossible to enter).
 */
export function NumberInput({ value, onChange, decimal = false, ...rest }: Props) {
  const [text, setText] = useState(value === undefined ? "" : String(value));

  // Follow outside changes (e.g. form reset) without clobbering "0." while typing.
  const parsed = text === "" || text === "." ? undefined : Number(text);
  if (parsed !== value && !(Number.isNaN(parsed) && value === undefined)) {
    const next = value === undefined ? "" : String(value);
    if (next !== text) setText(next);
  }

  return (
    <Input
      type="text"
      inputMode={decimal ? "decimal" : "numeric"}
      autoComplete="off"
      value={text}
      onChange={(e) => {
        const next = sanitize(e.target.value, decimal);
        setText(next);
        onChange(next === "" || next === "." ? undefined : Number(next));
      }}
      {...rest}
    />
  );
}
