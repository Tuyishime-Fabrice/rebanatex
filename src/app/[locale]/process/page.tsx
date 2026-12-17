import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Play } from "lucide-react";
import { ArrowButtonLink, Eyebrow } from "@/components/ui/action-link";
import { ContentImage } from "@/components/ui/content-image";
import { ContentIcon } from "@/components/ui/icon";
import { RichText } from "@/components/ui/rich-text";
import { ContentSection } from "@/components/public/content-section";
import { EmptyState } from "@/components/public/empty-state";
import { getProcessSteps } from "@/lib/content/company";
import { getPage, type PageSection } from "@/lib/content/site";
import { cmsPageMetadata } from "@/lib/page-metadata";
import { publicStorageUrl } from "@/lib/storage";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/process">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "nav" });
  return cmsPageMetadata("process", locale, "/process", t("process"));
}

const BENEFIT_ICONS = ["users", "recycle", "cog", "sun", "spool", "hand-heart"];

export default async function ProcessPage({ params }: PageProps<"/[locale]/process">) {
  const { locale } = await params;
  const t = await getTranslations("process");
  const tNav = await getTranslations("nav");
  const [page, steps] = await Promise.all([getPage("process", locale), getProcessSteps(locale)]);
  const sections = page?.sections ?? [];
  const benefits = sections.filter((section) => section.key.startsWith("benefit-"));
  const video = sections.find((section) => section.key === "video");
  const result = sections.find((section) => section.key === "result");
  const others = sections.filter((section) => !section.key.startsWith("benefit-") && section.key !== "video" && section.key !== "result");

  return (
    <>
      <section className="bg-fibre-50 pt-14 pb-14 lg:pt-20 lg:pb-20">
        <div className="container-site flex flex-col items-center text-center">
          <Eyebrow>{page?.eyebrow ?? tNav("process")}</Eyebrow>
          <h1 className="title-case mt-5 max-w-[880px] font-display text-[2.6rem] leading-[1.05] font-medium tracking-[-0.02em] sm:text-6xl lg:text-[4.5rem]">
            {page?.title ?? tNav("process")}
          </h1>
          {page?.subtitle ? <p className="mt-6 max-w-[620px] text-base leading-[1.6] text-ink-600">{page.subtitle}</p> : null}
          {steps.length ? (
            <nav aria-label={t("stagesTitle")} className="mt-8">
              <ul className="flex flex-wrap justify-center gap-2">
                {steps.map((step) => (
                  <li key={step.id}>
                    <a href={`#phase-${step.stepNumber}`} className="inline-flex h-9 items-center gap-2 rounded-full border border-fibre-200 bg-white pr-4 pl-1.5 text-xs font-medium text-forest-900 hover:border-forest-900">
                      <span className="grid size-6 place-items-center rounded-full bg-sprout text-[0.6875rem]">{String(step.stepNumber).padStart(2, "0")}</span>
                      {step.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </div>
      </section>

      {benefits.length ? <Benefits benefits={benefits} video={video} heroImagePath={page?.heroImagePath ?? null} watchLabel={t("watch")} /> : null}

      {steps.length ? (
        <section className="py-16 lg:py-24" aria-label={t("stagesTitle")}>
          <ol className="container-site flex flex-col gap-16 lg:gap-24">
            {steps.map((step, index) => {
              const imageRight = index % 2 === 1;
              const number = String(step.stepNumber).padStart(2, "0");
              return (
                <li key={step.id} id={`phase-${step.stepNumber}`} className="grid scroll-mt-28 items-center gap-8 lg:grid-cols-2 lg:gap-16">
                  <div className={cn("relative", imageRight && "lg:order-2")}>
                    <ContentImage path={step.imagePath} alt={step.imageAlt ?? step.title} sizes="(min-width: 1024px) 45vw, 100vw" ratio="aspect-[580/464]" className="rounded-md" />
                    <span className="absolute top-4 left-4 rounded-full bg-sprout px-3 py-1 text-xs font-medium text-forest-900">
                      {t("phase")} {number}
                    </span>
                  </div>
                  <div className={cn(imageRight && "lg:order-1")}>
                    {/* Large faded phase number (decorative, as in the design). */}
                    <svg viewBox="0 0 120 80" className="h-[4.5rem] w-auto" aria-hidden="true" focusable="false">
                      <text x="0" y="68" className="fill-fibre-200 font-display font-medium" style={{ fontSize: 88 }}>
                        {number}
                      </text>
                    </svg>
                    <h2 className="heading-3 mt-2">{step.title}</h2>
                    <RichText content={step.description ?? step.summary} className="phase-points mt-5 text-[0.9375rem]" />
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      ) : (
        <div className="container-site py-16">
          <EmptyState title={t("empty")} />
        </div>
      )}

      {result ? <ResultBanner section={result} /> : null}

      {others.map((section, index) => (
        <ContentSection key={section.id} section={section} index={index} />
      ))}
    </>
  );
}

function Benefits({ benefits, video, heroImagePath, watchLabel }: { benefits: PageSection[]; video: PageSection | undefined; heroImagePath: string | null; watchLabel: string }) {
  const half = Math.ceil(benefits.length / 2);
  const imagePath = video?.imagePath ?? heroImagePath;
  const column = (items: PageSection[], offset: number) => (
    <ul className="flex flex-col gap-10">
      {items.map((benefit, index) => (
        <li key={benefit.id}>
          <ContentIcon name={BENEFIT_ICONS[(offset + index) % BENEFIT_ICONS.length]} className="size-6 text-forest-900" />
          <h2 className="mt-3 font-display text-lg font-medium">{benefit.heading}</h2>
          {benefit.body ? <p className="mt-2 text-sm leading-[1.6] text-ink-600">{benefit.body}</p> : null}
        </li>
      ))}
    </ul>
  );
  return (
    <section className="bg-fibre-100 py-16 lg:py-24">
      <div className={cn("container-site grid items-center gap-10", imagePath ? "lg:grid-cols-[1fr_minmax(0,420px)_1fr] lg:gap-14" : "md:grid-cols-2")}>
        {column(benefits.slice(0, half), 0)}
        {imagePath ? (
          <figure className="relative order-first overflow-hidden rounded-md lg:order-none">
            <div className="relative aspect-[410/480]">
              <Image src={publicStorageUrl(imagePath)!} alt={video?.imageAlt ?? ""} fill sizes="(min-width: 1024px) 420px, 100vw" className="object-cover" />
            </div>
            {video?.ctaHref ? (
              <a href={video.ctaHref} target="_blank" rel="noopener noreferrer" className="group absolute inset-0 grid place-items-center" aria-label={video.ctaLabel ?? watchLabel}>
                <span className="grid size-16 place-items-center rounded-full bg-forest-900 text-cream transition-transform group-hover:scale-105">
                  <Play className="size-6 fill-current" aria-hidden="true" />
                </span>
              </a>
            ) : null}
            {video?.heading ? (
              <figcaption className="absolute bottom-4 left-4 rounded-full bg-fibre-50 px-3 py-1.5 text-xs font-medium text-forest-900">{video.heading}</figcaption>
            ) : null}
          </figure>
        ) : null}
        {column(benefits.slice(half), half)}
      </div>
    </section>
  );
}

function ResultBanner({ section }: { section: PageSection }) {
  const src = publicStorageUrl(section.imagePath);
  return (
    <section className="pb-16 lg:pb-24">
      <div className="container-site">
        <div className="relative isolate overflow-hidden rounded-xl bg-forest-900">
          {src ? <Image src={src} alt="" fill sizes="(min-width: 1440px) 1280px, 100vw" className="-z-20 object-cover" /> : <div className="fibre-texture-dark absolute inset-0 -z-20" />}
          <div className="absolute inset-0 -z-10 bg-forest-900/75" aria-hidden="true" />
          <div className="flex min-h-[380px] flex-col items-center justify-center gap-5 px-6 py-16 text-center">
            {section.eyebrow ? <Eyebrow tone="inverse">{section.eyebrow}</Eyebrow> : null}
            {section.heading ? <h2 className="heading-2 title-case text-cream">{section.heading}</h2> : null}
            {section.body ? <p className="max-w-[520px] text-[0.9375rem] leading-[1.6] text-mist">{section.body}</p> : null}
            {section.ctaHref && section.ctaLabel ? (
              <ArrowButtonLink href={section.ctaHref} tone="on-dark" className="mt-2">
                {section.ctaLabel}
              </ArrowButtonLink>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
