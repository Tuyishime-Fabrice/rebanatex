import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/public/page-hero";
import { RichText } from "@/components/ui/rich-text";
import { getPage } from "@/lib/content/site";
import { cmsPageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/terms">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "nav" });
  return cmsPageMetadata("terms", locale, "/terms", t("terms"));
}

/** Terms of service: shown only once RE-BANATEX publishes the page with its legal text. */
export default async function TermsPage({ params }: PageProps<"/[locale]/terms">) {
  const { locale } = await params;
  const tNav = await getTranslations("nav");
  const page = await getPage("terms", locale);
  if (!page?.body) notFound();
  return (
    <>
      <PageHero eyebrow={page.eyebrow} title={page.title ?? tNav("terms")} subtitle={page.subtitle} breadcrumbs={[{ label: tNav("terms") }]} compact />
      <div className="container-site max-w-3xl py-14 lg:py-20">
        <RichText content={page.body} />
      </div>
    </>
  );
}
