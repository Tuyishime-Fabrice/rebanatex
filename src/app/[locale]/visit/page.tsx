import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { TourForm } from "@/components/forms/tour-form";
import { ContentSection } from "@/components/public/content-section";
import { FaqList } from "@/components/public/faq-list";
import { PageHero } from "@/components/public/page-hero";
import { SectionHeading } from "@/components/ui/section-heading";
import { getFaqs } from "@/lib/content/company";
import { getPage } from "@/lib/content/site";
import { cmsPageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/visit">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "nav" });
  return cmsPageMetadata("visit", locale, "/visit", t("visit"));
}

export default async function VisitPage({ params }: PageProps<"/[locale]/visit">) {
  const { locale } = await params;
  const t = await getTranslations("visit");
  const tNav = await getTranslations("nav");
  const [page, faqs] = await Promise.all([getPage("visit", locale), getFaqs(locale, "visits")]);
  return (
    <>
      <PageHero
        eyebrow={page?.eyebrow}
        title={page?.title ?? tNav("visit")}
        subtitle={page?.subtitle}
        imagePath={page?.heroImagePath}
        imageAlt={page?.title}
        breadcrumbs={[{ label: tNav("visit") }]}
      />
      {page?.sections.map((section, index) => <ContentSection key={section.id} section={section} index={index} />)}
      <section className="container-site grid gap-10 py-16 lg:grid-cols-12 lg:py-20" aria-labelledby="visit-form-heading">
        <div className="lg:col-span-4">
          <SectionHeading id="visit-form-heading" title={t("formTitle")} lead={t("formLead")} />
        </div>
        <div className="lg:col-span-8">
          <TourForm />
        </div>
      </section>
      {faqs.length ? (
        <section className="border-t border-ink-900/10 bg-fibre-100 py-16 lg:py-20" aria-labelledby="visit-faq-heading">
          <div className="container-site">
            <SectionHeading id="visit-faq-heading" title={t("expectTitle")} className="mb-10" />
            <FaqList faqs={faqs} />
          </div>
        </section>
      ) : null}
    </>
  );
}
