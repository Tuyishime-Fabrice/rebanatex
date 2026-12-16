import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string | null;
  title: ReactNode;
  lead?: string | null;
  align?: "left" | "center";
  as?: "h1" | "h2";
  className?: string;
  tone?: "default" | "inverse";
  id?: string;
}

export function SectionHeading({ eyebrow, title, lead, align = "left", as = "h2", className, tone = "default", id }: SectionHeadingProps) {
  const Heading = as;
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow ? <p className={cn("eyebrow mb-4", tone === "inverse" && "text-fibre-400")}>{eyebrow}</p> : null}
      <Heading
        id={id}
        className={cn(
          as === "h1" ? "text-4xl leading-[1.08] sm:text-5xl lg:text-[3.5rem]" : "text-3xl leading-tight sm:text-4xl",
          tone === "inverse" && "text-fibre-50",
        )}
      >
        {title}
      </Heading>
      {lead ? (
        <p className={cn("mt-5 text-lg leading-relaxed text-ink-600", tone === "inverse" && "text-fibre-200")}>{lead}</p>
      ) : null}
    </div>
  );
}
