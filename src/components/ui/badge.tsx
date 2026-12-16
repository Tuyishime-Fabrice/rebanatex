import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type BadgeTone = "neutral" | "green" | "fibre" | "warning" | "danger" | "info";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-ink-100 text-ink-700",
  green: "bg-forest-100 text-forest-800",
  fibre: "bg-fibre-200 text-fibre-700",
  warning: "bg-warning-50 text-warning-700 ring-1 ring-warning-700/15",
  danger: "bg-danger-50 text-danger-700 ring-1 ring-danger-700/15",
  info: "bg-leaf-100 text-leaf-600",
};

export function Badge({ tone = "neutral", children, className }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-xs px-2 py-0.5 text-xs font-semibold whitespace-nowrap", tones[tone], className)}>
      {children}
    </span>
  );
}
