import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LegalPage } from "@/components/public/legal-page";
import { cmsPageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/delivery">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "nav" });
  return cmsPageMetadata("delivery", locale, "/delivery", t("delivery"));
}

export default async function Page({ params }: PageProps<"/[locale]/delivery">) {
  const { locale } = await params;
  const t = await getTranslations("nav");
  return <LegalPage pageKey="delivery" locale={locale} fallbackTitle={t("delivery")} />;
}
