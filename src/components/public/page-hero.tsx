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

/** Interior page header from the design: breadcrumb, H1, lead and optional rounded image. */
export function PageHero({ eyebrow, title, subtitle, imagePath, imageAlt, breadcrumbs, children, compact }: PageHeroProps) {
  return (
    <section className="bg-fibre-50">
      <div className={cn("container-site grid gap-10 lg:grid-cols-12 lg:items-end", compact ? "pt-8 pb-10 lg:pb-12" : "pt-8 pb-12 lg:pb-16")}>
        <div className={cn(imagePath ? "lg:col-span-6" : "lg:col-span-9")}>
          {breadcrumbs ? <Breadcrumbs items={breadcrumbs} className="mb-8 lg:mb-10" /> : null}
          {eyebrow ? <p className="eyebrow mb-3">{eyebrow}</p> : null}
          <h1 className="heading-2 title-case">{title}</h1>
          {subtitle ? <p className="mt-5 max-w-2xl text-base leading-[1.6] text-ink-600">{subtitle}</p> : null}
          {children ? <div className="mt-8">{children}</div> : null}
        </div>
        {imagePath ? (
          <div className="lg:col-span-6">
            <ContentImage path={imagePath} alt={imageAlt ?? ""} sizes="(min-width: 1024px) 45vw, 100vw" ratio="aspect-[4/3]" className="rounded-lg" priority />
          </div>
        ) : null}
      </div>
    </section>
  );
}
