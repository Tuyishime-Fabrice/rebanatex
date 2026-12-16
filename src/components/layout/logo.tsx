import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * The company logo uploaded in Site settings; until one is uploaded, a text
 * wordmark with a neutral mark is shown instead.
 */
export function Wordmark({ className, tone = "dark", logoUrl, name = "RE-BANATEX" }: { className?: string; tone?: "dark" | "light"; logoUrl?: string | null; name?: string }) {
  if (logoUrl) {
    return (
      <span className={cn("inline-flex items-center", tone === "light" && "rounded-xs bg-fibre-50 px-2 py-1", className)}>
        <Image src={logoUrl} alt={name} width={180} height={48} className="h-9 w-auto max-w-[11rem] object-contain" priority={tone === "dark"} sizes="180px" />
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center gap-2.5 font-display text-xl font-semibold tracking-tight", tone === "light" ? "text-fibre-50" : "text-forest-900", className)}>
      <svg viewBox="0 0 32 32" className="size-7 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="3" className={tone === "light" ? "fill-fibre-400" : "fill-forest-800"} />
        <path d="M9 24c0-9 5-15 14-17-3 4-4.5 8-4.5 12.5M9 24c3-1 6-3 9.5-5" fill="none" strokeWidth="2" strokeLinecap="round"
          className={tone === "light" ? "stroke-forest-900" : "stroke-fibre-200"} />
      </svg>
      {name}
    </span>
  );
}
