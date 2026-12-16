import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/public/page-hero";
import { RichText } from "@/components/ui/rich-text";
import { getPage } from "@/lib/content/site";
import { cmsPageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/privacy">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "nav" });
  return cmsPageMetadata("privacy", locale, "/privacy", t("privacy"));
}

export default async function PrivacyPage({ params }: PageProps<"/[locale]/privacy">) {
  const { locale } = await params;
  const tNav = await getTranslations("nav");
  const page = await getPage("privacy", locale);
  return (
    <>
      <PageHero eyebrow={page?.eyebrow} title={page?.title ?? tNav("privacy")} subtitle={page?.subtitle} breadcrumbs={[{ label: tNav("privacy") }]} compact />
      <div className="container-site max-w-3xl py-14 lg:py-20">
        <RichText content={page?.body} />
      </div>
    </>
  );
}
