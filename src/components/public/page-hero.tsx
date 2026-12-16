import type { ReactNode } from "react";
import { ContentImage } from "@/components/ui/content-image";
import { Breadcrumbs, type Crumb } from "./breadcrumbs";
import { cn } from "@/lib/utils";

interface PageHeroProps {
  eyebrow?: string | null;
  title: string;
  subtitle?: string | null;
  imagePath?: string | null;
  imageAlt?: string;
  breadcrumbs?: Crumb[];
  children?: ReactNode;
  compact?: boolean;
}

/** Interior page header: breadcrumbs, title, lead and optional image. */
export function PageHero({ eyebrow, title, subtitle, imagePath, imageAlt, breadcrumbs, children, compact }: PageHeroProps) {
  return (
    <section className="border-b border-ink-900/10 bg-fibre-100">
      <div className={cn("container-site grid gap-10 lg:grid-cols-12 lg:items-end", compact ? "py-12 lg:py-14" : "py-14 lg:py-20")}>
        <div className={cn(imagePath ? "lg:col-span-7" : "lg:col-span-9")}>
          {breadcrumbs ? <Breadcrumbs items={breadcrumbs} className="mb-8" /> : null}
          {eyebrow ? <p className="eyebrow mb-4">{eyebrow}</p> : null}
          <h1 className="text-4xl leading-[1.06] sm:text-5xl lg:text-[3.6rem]">{title}</h1>
          {subtitle ? <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-600 sm:text-xl">{subtitle}</p> : null}
          {children ? <div className="mt-8">{children}</div> : null}
        </div>
        {imagePath ? (
          <div className="lg:col-span-5">
            <ContentImage path={imagePath} alt={imageAlt ?? ""} sizes="(min-width: 1024px) 40vw, 100vw" ratio="aspect-[4/3]" priority />
          </div>
        ) : null}
      </div>
    </section>
  );
}
