import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ContentSection } from "@/components/public/content-section";
import { PageHero } from "@/components/public/page-hero";
import { PartnerList } from "@/components/public/partner-list";
import { ContentIcon } from "@/components/ui/icon";
import { SectionHeading } from "@/components/ui/section-heading";
import { getImpactMetrics, getPartners } from "@/lib/content/company";
import { getPage } from "@/lib/content/site";
import { cmsPageMetadata } from "@/lib/page-metadata";
import { formatDate } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/sustainability">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "nav" });
  return cmsPageMetadata("sustainability", locale, "/sustainability", t("sustainability"));
}

const PILLARS = [
  ["waste", "recycle"],
  ["circular", "leaf"],
  ["production", "shirt"],
  ["employment", "users"],
  ["community", "heart-handshake"],
  ["manufacturing", "factory"],
] as const;

export default async function SustainabilityPage({ params }: PageProps<"/[locale]/sustainability">) {
  const { locale } = await params;
  const t = await getTranslations("sustainability");
  const tNav = await getTranslations("nav");
  const tCommon = await getTranslations("common");
  const [page, metrics, recognition] = await Promise.all([
    getPage("sustainability", locale),
    getImpactMetrics(locale),
    getPartners(locale, ["certification", "award", "membership"]),
  ]);

  return (
    <>
      <PageHero
        eyebrow={page?.eyebrow}
        title={page?.title ?? tNav("sustainability")}
        subtitle={page?.subtitle}
        imagePath={page?.heroImagePath}
        imageAlt={page?.title}
        breadcrumbs={[{ label: tNav("sustainability") }]}
      />

      <section className="py-14 lg:py-20">
        <div className="container-site">
          <ul className="grid gap-px bg-ink-200 sm:grid-cols-2 lg:grid-cols-3">
            {PILLARS.map(([key, icon]) => (
              <li key={key} className="flex gap-4 bg-fibre-50 p-6">
                <ContentIcon name={icon} className="size-7 shrink-0 text-leaf-600" />
                <div>
                  <h2 className="font-display text-lg leading-snug text-ink-950">{t(`pillars.${key}`)}</h2>
                  <p className="mt-2 text-sm leading-[1.6] text-ink-600">{t(`pillarText.${key}`)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {page?.sections.map((section, index) => <ContentSection key={section.id} section={section} index={index + 1} />)}

      {metrics.length ? (
        <section className="fibre-texture-dark py-16 text-fibre-50 lg:py-24" aria-labelledby="metrics-heading">
          <div className="container-site">
            <SectionHeading id="metrics-heading" title={t("metricsTitle")} lead={t("metricsNote")} tone="inverse" className="mb-12" />
            <dl className="grid gap-px bg-fibre-100/15 sm:grid-cols-2 lg:grid-cols-4">
              {metrics.map((metric) => (
                <div key={metric.id} className="flex flex-col bg-forest-900 p-7">
                  <ContentIcon name={metric.icon} className="size-6 text-fibre-400" />
                  <dt className="order-2 mt-2 font-semibold text-fibre-100">{metric.label}</dt>
                  <dd className="order-1 mt-6 font-display text-5xl text-fibre-50">
                    {new Intl.NumberFormat(locale === "rw" ? "en" : locale).format(metric.value)}
                    {metric.unit ? <span className="ml-1 text-2xl text-fibre-300">{metric.unit}</span> : null}
                  </dd>
                  {metric.description ? <dd className="order-3 mt-2 text-sm text-fibre-200">{metric.description}</dd> : null}
                  <dd className="order-4 mt-3 text-xs text-fibre-300">
                    {[metric.source ? tCommon("source", { source: metric.source }) : null, metric.asOfDate ? tCommon("asOf", { date: formatDate(metric.asOfDate, locale) }) : null]
                      .filter(Boolean)
                      .join(" · ")}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      ) : null}

      {recognition.length ? <PartnerList title={t("recognitionTitle")} partners={recognition} /> : null}
    </>
  );
}
