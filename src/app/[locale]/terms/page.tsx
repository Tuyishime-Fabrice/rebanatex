import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LegalPage } from "@/components/public/legal-page";
import { cmsPageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/terms">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "nav" });
  return cmsPageMetadata("terms", locale, "/terms", t("terms"));
}

export default async function Page({ params }: PageProps<"/[locale]/terms">) {
  const { locale } = await params;
  const t = await getTranslations("nav");
  return <LegalPage pageKey="terms" locale={locale} fallbackTitle={t("terms")} />;
}
