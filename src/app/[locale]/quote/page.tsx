import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/public/page-hero";
import { QuoteBuilder } from "@/components/public/quote-builder";
import { getPage } from "@/lib/content/site";
import { cmsPageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/quote">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "nav" });
  const metadata = await cmsPageMetadata("quote", locale, "/quote", t("quote"));
  return { ...metadata, robots: { index: false, follow: true } };
}

export default async function QuotePage({ params }: PageProps<"/[locale]/quote">) {
  const { locale } = await params;
  const tNav = await getTranslations("nav");
  const page = await getPage("quote", locale);
  return (
    <>
      <PageHero eyebrow={page?.eyebrow} title={page?.title ?? tNav("quote")} subtitle={page?.subtitle} breadcrumbs={[{ label: tNav("products"), href: "/products" }, { label: tNav("quote") }]} compact />
      <section className="container-site py-12 lg:py-16">
        <QuoteBuilder />
      </section>
    </>
  );
}
