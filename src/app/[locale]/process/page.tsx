import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ContentSection } from "@/components/public/content-section";
import { EmptyState } from "@/components/public/empty-state";
import { PageHero } from "@/components/public/page-hero";
import { buttonClasses } from "@/components/ui/button";
import { ContentImage } from "@/components/ui/content-image";
import { ContentIcon } from "@/components/ui/icon";
import { RichText } from "@/components/ui/rich-text";
import { getProcessSteps } from "@/lib/content/company";
import { getPage } from "@/lib/content/site";
import { cmsPageMetadata } from "@/lib/page-metadata";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/process">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "nav" });
  return cmsPageMetadata("process", locale, "/process", t("process"));
}

export default async function ProcessPage({ params }: PageProps<"/[locale]/process">) {
  const { locale } = await params;
  const t = await getTranslations("process");
  const tNav = await getTranslations("nav");
  const tCommon = await getTranslations("common");
  const [page, steps] = await Promise.all([getPage("process", locale), getProcessSteps(locale)]);

  return (
    <>
      <PageHero
        eyebrow={page?.eyebrow}
        title={page?.title ?? tNav("process")}
        subtitle={page?.subtitle}
        imagePath={page?.heroImagePath}
        imageAlt={page?.title}
        breadcrumbs={[{ label: tNav("process") }]}
      />

      <section className="py-16 lg:py-24" aria-label={t("stagesTitle")}>
        <div className="container-site">
          {steps.length ? (
            <ol className="space-y-16 lg:space-y-24">
              {steps.map((step, index) => (
                <li key={step.id} id={`step-${step.stepNumber}`} className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-16">
                  <div className={cn("lg:col-span-6", index % 2 === 1 && "lg:order-2")}>
                    <ContentImage path={step.imagePath} alt={step.imageAlt ?? step.title} sizes="(min-width: 1024px) 45vw, 100vw" ratio="aspect-[4/3]" />
                  </div>
                  <div className={cn("lg:col-span-6", index % 2 === 1 && "lg:order-1")}>
                    <div className="flex items-center gap-4">
                      <span className="grid size-12 place-items-center bg-forest-800 text-fibre-50">
                        <ContentIcon name={step.icon} className="size-6" />
                      </span>
                      <p className="eyebrow">{tCommon("step", { number: step.stepNumber })}</p>
                    </div>
                    <h2 className="mt-6 text-3xl sm:text-4xl">{step.title}</h2>
                    {step.summary ? <p className="mt-4 text-lg leading-relaxed text-ink-700">{step.summary}</p> : null}
                    {step.description && step.description !== step.summary ? <RichText content={step.description} className="mt-4" /> : null}
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <EmptyState title={t("empty")} />
          )}
        </div>
      </section>

      {page?.sections.map((section, index) => <ContentSection key={section.id} section={section} index={index + 1} />)}

      <section className="fibre-texture-dark py-16 text-fibre-50 lg:py-20">
        <div className="container-site flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-3xl text-fibre-50">{t("ctaTitle")}</h2>
            <p className="mt-3 text-lg text-fibre-200">{t("ctaBody")}</p>
          </div>
          <Link href="/visit" className={buttonClasses("light", "lg")}>
            {t("ctaButton")}
          </Link>
        </div>
      </section>
    </>
  );
}
