import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/public/empty-state";
import { FaqList } from "@/components/public/faq-list";
import { PageHero } from "@/components/public/page-hero";
import { buttonClasses } from "@/components/ui/button";
import { plainText } from "@/components/ui/rich-text";
import { Link } from "@/i18n/navigation";
import { getFaqs } from "@/lib/content/company";
import { getPage } from "@/lib/content/site";
import { cmsPageMetadata } from "@/lib/page-metadata";
import { jsonLd } from "@/lib/seo";

const CATEGORY_ORDER = ["general", "products", "orders", "business", "visits", "careers", "sustainability"];

export async function generateMetadata({ params }: PageProps<"/[locale]/faq">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "nav" });
  return cmsPageMetadata("faq", locale, "/faq", t("faq"));
}

export default async function FaqPage({ params }: PageProps<"/[locale]/faq">) {
  const { locale } = await params;
  const t = await getTranslations("faq");
  const tNav = await getTranslations("nav");
  const [page, faqs] = await Promise.all([getPage("faq", locale), getFaqs(locale)]);
  const groups = CATEGORY_ORDER.map((category) => ({ category, items: faqs.filter((faq) => faq.category === category) })).filter((group) => group.items.length);

  const structured = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: plainText(faq.answer) } })),
  };

  return (
    <>
      {faqs.length ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured) }} /> : null}
      <PageHero eyebrow={page?.eyebrow} title={page?.title ?? tNav("faq")} subtitle={page?.subtitle} breadcrumbs={[{ label: tNav("faq") }]} compact />
      <div className="container-site max-w-4xl py-14 lg:py-20">
        {groups.length ? (
          <div className="space-y-14">
            {groups.map((group) => (
              <section key={group.category} aria-labelledby={`faq-${group.category}`}>
                <h2 id={`faq-${group.category}`} className="mb-4 text-2xl">
                  {t.has(`categories.${group.category}`) ? t(`categories.${group.category}`) : group.category}
                </h2>
                <FaqList faqs={group.items} />
              </section>
            ))}
          </div>
        ) : (
          <EmptyState title={t("empty")} />
        )}
        <div className="mt-16 flex flex-col items-start gap-4 border-t border-ink-900/10 pt-10 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xl font-semibold">{t("stillQuestions")}</p>
          <Link href="/contact" className={buttonClasses("primary", "md")}>
            {t("contactUs")}
          </Link>
        </div>
      </div>
    </>
  );
}
