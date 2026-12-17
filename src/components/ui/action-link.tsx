import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type Tone = "primary" | "on-dark";

/**
 * Primary call to action with the sprout arrow chip (Button, Icon=Arrow).
 * "on-dark" is the cream variant used on forest sections.
 */
export function ArrowButtonLink({ href, children, tone = "primary", className }: { href: string; children: ReactNode; tone?: Tone; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex h-14 items-center gap-3.5 rounded-full pr-2 pl-6 text-[0.9375rem] font-medium transition-colors",
        tone === "primary" ? "bg-forest-900 text-cream hover:bg-forest-800" : "bg-cream text-forest-900 hover:bg-[#ece0ad]",
        className,
      )}
    >
      {children}
      <span className={cn("grid size-10 place-items-center rounded-full", tone === "primary" ? "bg-sprout text-forest-900" : "bg-forest-900 text-cream")}>
        <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:rotate-45" aria-hidden="true" />
      </span>
    </Link>
  );
}

/** Underlined text link with arrow ("Text Link"): the arrow slides right on hover. */
export function TextLink({ href, children, tone = "dark", className }: { href: string; children: ReactNode; tone?: "dark" | "light"; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex h-12 items-center gap-2 border-b text-[0.9375rem] font-medium transition-colors",
        tone === "light" ? "border-cream text-cream hover:border-sprout" : "border-forest-900 text-forest-900 hover:border-sprout",
        className,
      )}
    >
      {children}
      <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
    </Link>
  );
}

/** Small outlined pill link with arrow, e.g. "View all products". */
export function PillLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex h-12 items-center gap-2 rounded-full border border-forest-900 px-5 text-sm font-medium text-forest-900 transition-colors hover:bg-forest-900 hover:text-cream",
        className,
      )}
    >
      {children}
      <ArrowUpRight className="size-4 transition-transform group-hover:rotate-45" aria-hidden="true" />
    </Link>
  );
}

/** Section eyebrow with the sprout dot (Eyebrow/M · 12). */
export function Eyebrow({ children, tone = "default", className }: { children: ReactNode; tone?: "default" | "inverse"; className?: string }) {
  return <p className={cn("eyebrow", tone === "inverse" && "eyebrow-inverse", className)}>{children}</p>;
}
