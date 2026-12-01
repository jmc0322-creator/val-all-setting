import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";

export type Severity = "good" | "warning" | "critical";

const MAP = {
  good: { variant: "success", Icon: CheckCircle2, text: "양호" },
  warning: { variant: "warning", Icon: AlertTriangle, text: "주의" },
  critical: { variant: "danger", Icon: XCircle, text: "위험" },
} as const;

export function StatusBadge({ severity, label }: { severity: Severity; label?: string }) {
  const { variant, Icon, text } = MAP[severity];
  return (
    <Badge variant={variant}>
      <Icon />
      {label ?? text}
    </Badge>
  );
}

export const severityTextClass: Record<Severity, string> = {
  good: "text-success",
  warning: "text-warning",
  critical: "text-danger",
};

export const severityBgClass: Record<Severity, string> = {
  good: "bg-success",
  warning: "bg-warning",
  critical: "bg-danger",
};
