import { Link } from "@/i18n/navigation";
import { ContentImage } from "@/components/ui/content-image";
import { RichText } from "@/components/ui/rich-text";
import { buttonClasses } from "@/components/ui/button";
import type { PageSection } from "@/lib/content/site";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

function SectionLink({ section, tone = "default" }: { section: PageSection; tone?: "default" | "inverse" }) {
  if (!section.ctaHref || !section.ctaLabel) return null;
  const external = /^https?:/.test(section.ctaHref);
  const className = buttonClasses(tone === "inverse" ? "light" : "outline", "md", "mt-8");
  return external ? (
    <a href={section.ctaHref} className={className} target="_blank" rel="noopener noreferrer">
      {section.ctaLabel}
    </a>
  ) : (
    <Link href={section.ctaHref} className={className}>
      {section.ctaLabel}
    </Link>
  );
}

/** Renders a CMS page section according to the layout chosen by editors. */
export function ContentSection({ section, index = 0 }: { section: PageSection; index?: number }) {
  if (section.layout === "cta") {
    return (
      <section className="fibre-texture-dark text-fibre-50">
        <div className="container-site flex flex-col gap-8 py-16 lg:flex-row lg:items-center lg:justify-between lg:py-20">
          <div className="max-w-2xl">
            {section.eyebrow ? <p className="eyebrow mb-4 text-fibre-400">{section.eyebrow}</p> : null}
            {section.heading ? <h2 className="text-3xl leading-tight text-fibre-50 sm:text-4xl">{section.heading}</h2> : null}
            {section.body ? <p className="mt-5 text-lg text-fibre-200">{section.body}</p> : null}
          </div>
          <div className="shrink-0">
            <SectionLink section={section} tone="inverse" />
          </div>
        </div>
      </section>
    );
  }

  if (section.layout === "quote") {
    return (
      <section className="container-site py-16 lg:py-24">
        <figure className="mx-auto max-w-3xl text-center">
          <blockquote className="font-display text-2xl leading-snug text-ink-950 sm:text-3xl">{section.body}</blockquote>
          {section.heading ? <figcaption className="mt-6 text-sm font-semibold text-ink-600">{section.heading}</figcaption> : null}
        </figure>
      </section>
    );
  }

  const hasImage = section.layout !== "text";
  const imageFirst = section.layout === "image-text" || (section.layout === "feature" && index % 2 === 1);
  return (
    <section className={cn("py-16 lg:py-24", index % 2 === 1 && "bg-fibre-100")}>
      <div className={cn("container-site grid gap-10 lg:gap-16", hasImage && "lg:grid-cols-2 lg:items-center")}>
        <Reveal className={cn(imageFirst && "lg:order-2", !hasImage && "max-w-3xl")}>
          {section.eyebrow ? <p className="eyebrow mb-4">{section.eyebrow}</p> : null}
          {section.heading ? <h2 className="text-3xl leading-tight sm:text-4xl">{section.heading}</h2> : null}
          <RichText content={section.body} className="mt-6" />
          <SectionLink section={section} />
        </Reveal>
        {hasImage ? (
          <div className={cn(imageFirst && "lg:order-1")}>
            <ContentImage path={section.imagePath} alt={section.imageAlt ?? section.heading ?? ""} sizes="(min-width: 1024px) 50vw, 100vw" ratio="aspect-[5/4]" />
          </div>
        ) : null}
      </div>
    </section>
  );
}
