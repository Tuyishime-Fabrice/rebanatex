import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Subtle fade-up as a section scrolls into view, using CSS scroll-driven
 * animations. Pure progressive enhancement: content is always visible in the
 * server HTML (no JS needed), browsers without support simply show it, and the
 * effect is disabled for visitors who prefer reduced motion.
 */
export function Reveal({ children, className }: { children: ReactNode; delay?: number; className?: string }) {
  return <div className={cn("reveal", className)}>{children}</div>;
}
