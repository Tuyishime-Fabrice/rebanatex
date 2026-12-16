import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function EmptyState({ title, description, action, className }: { title: string; description?: string; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("border border-dashed border-ink-300 bg-white/60 px-6 py-14 text-center", className)}>
      <p className="font-display text-xl text-ink-900">{title}</p>
      {description ? <p className="mx-auto mt-2 max-w-md text-ink-600">{description}</p> : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
