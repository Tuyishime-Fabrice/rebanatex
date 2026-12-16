import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { ContentSection } from "@/components/public/content-section";
import { FaqList } from "@/components/public/faq-list";
import { PageHero } from "@/components/public/page-hero";
import { ContentImage } from "@/components/ui/content-image";
import { ContentIcon } from "@/components/ui/icon";
import { RichText } from "@/components/ui/rich-text";
import { Link } from "@/i18n/navigation";
import { SectionHeading } from "@/components/ui/section-heading";
import { getBusinessServices, getFaqs } from "@/lib/content/company";
import { getPage } from "@/lib/content/site";
import { cmsPageMetadata } from "@/lib/page-metadata";
import { BUSINESS_INQUIRY_TYPES } from "@/lib/validation/public-forms";

export async function generateMetadata({ params }: PageProps<"/[locale]/business">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "nav" });
  return cmsPageMetadata("business", locale, "/business", t("business"));
}

type BusinessType = (typeof BUSINESS_INQUIRY_TYPES)[number];

async function BusinessForm({ searchParams }: { searchParams: PageProps<"/[locale]/business">["searchParams"] }) {
  const raw = (await searchParams).type;
  const type = typeof raw === "string" && (BUSINESS_INQUIRY_TYPES as readonly string[]).includes(raw) ? (raw as BusinessType) : undefined;
  return <InquiryForm key={type ?? "default"} variant="business" defaultType={type} sourcePath="/business" />;
}

export default async function BusinessPage({ params, searchParams }: PageProps<"/[locale]/business">) {
  const { locale } = await params;
  const t = await getTranslations("business");
  const tNav = await getTranslations("nav");
  const [page, services, faqs] = await Promise.all([getPage("business", locale), getBusinessServices(locale), getFaqs(locale, "business")]);

  return (
    <>
      <PageHero
        eyebrow={page?.eyebrow}
        title={page?.title ?? tNav("business")}
        subtitle={page?.subtitle}
        imagePath={page?.heroImagePath}
        imageAlt={page?.title}
        breadcrumbs={[{ label: tNav("business") }]}
      />

      {services.length ? (
        <section className="py-16 lg:py-24" aria-labelledby="services-heading">
          <div className="container-site">
            <SectionHeading id="services-heading" title={t("servicesTitle")} className="mb-12" />
            <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {services.map((service) => (
                <li key={service.id} id={service.slug} className="flex scroll-mt-24 flex-col border border-ink-900/10 bg-fibre-50">
                  {service.imagePath ? <ContentImage path={service.imagePath} alt={service.title} sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw" /> : null}
                  <div className="flex flex-1 flex-col p-7">
                    {service.icon ? <ContentIcon name={service.icon} className="mb-5 size-7 text-forest-700" /> : null}
                    <h3 className="text-2xl">{service.title}</h3>
                    {service.summary ? <p className="mt-3 leading-relaxed text-ink-600">{service.summary}</p> : null}
                    {service.description ? <RichText content={service.description} className="mt-4 text-ink-700" /> : null}
                    <Link href={`/business?type=${service.inquiryType}#inquiry`} className="mt-auto pt-6 font-semibold text-forest-700 underline underline-offset-4">
                      {t("startInquiry")}
                      <span className="sr-only">: {service.title}</span>
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {page?.sections.map((section, index) => <ContentSection key={section.id} section={section} index={index} />)}

      <section id="inquiry" className="scroll-mt-24 border-t border-ink-900/10 bg-fibre-100 py-16 lg:py-24" aria-labelledby="inquiry-heading">
        <div className="container-site grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading id="inquiry-heading" title={t("formTitle")} lead={t("formLead")} />
          </div>
          <div className="lg:col-span-8">
            <Suspense fallback={<div className="h-[36rem] animate-pulse bg-fibre-200/60" aria-hidden="true" />}>
              <BusinessForm searchParams={searchParams} />
            </Suspense>
          </div>
        </div>
      </section>

      {faqs.length ? (
        <section className="container-site py-16 lg:py-24" aria-labelledby="business-faq-heading">
          <SectionHeading id="business-faq-heading" title={t("faqTitle")} className="mb-10" />
          <FaqList faqs={faqs} />
        </section>
      ) : null}
    </>
  );
}
