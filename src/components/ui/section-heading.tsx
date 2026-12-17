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
      {eyebrow ? <p className={cn("eyebrow mb-3", tone === "inverse" && "eyebrow-inverse")}>{eyebrow}</p> : null}
      <Heading
        id={id}
        className={cn(
          "title-case",
          as === "h1" ? "font-display text-4xl leading-[1.05] font-medium sm:text-5xl lg:text-[3.5rem]" : "heading-2",
          tone === "inverse" && "text-cream",
        )}
      >
        {title}
      </Heading>
      {lead ? (
        <p className={cn("mt-5 text-base leading-[1.6] text-ink-600", tone === "inverse" && "text-mist")}>{lead}</p>
      ) : null}
    </div>
  );
}
