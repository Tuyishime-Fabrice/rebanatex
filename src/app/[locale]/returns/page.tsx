import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LegalPage } from "@/components/public/legal-page";
import { cmsPageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/returns">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "nav" });
  return cmsPageMetadata("returns", locale, "/returns", t("returns"));
}

export default async function Page({ params }: PageProps<"/[locale]/returns">) {
  const { locale } = await params;
  const t = await getTranslations("nav");
  return <LegalPage pageKey="returns" locale={locale} fallbackTitle={t("returns")} />;
}
