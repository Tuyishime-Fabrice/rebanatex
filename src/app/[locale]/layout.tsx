import { BrandFonts } from "@/components/layout/brand-fonts";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { localeLabels, type Locale } from "@/i18n/config";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { getSiteSettings } from "@/lib/content/site";
import { siteUrl } from "@/lib/env";
import { absoluteUrl, jsonLd } from "@/lib/seo";
import { publicStorageUrl } from "@/lib/storage";
import { bodyFont, headingFont } from "../fonts";
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#17301f",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(siteUrl),
    title: { default: t("defaultTitle"), template: `%s | ${t("siteName")}` },
    description: t("defaultDescription"),
    applicationName: t("siteName"),
    formatDetection: { telephone: false },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "a11y" });
  const settings = await getSiteSettings(locale);

  const logoUrl = publicStorageUrl(settings.logoPath);
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.companyName,
    legalName: settings.legalName ?? undefined,
    url: absoluteUrl("/"),
    logo: logoUrl ? (logoUrl.startsWith("/") ? absoluteUrl(logoUrl) : logoUrl) : undefined,
    email: settings.contactEmail ?? undefined,
    telephone: settings.phone ?? undefined,
    address: settings.country
      ? {
          "@type": "PostalAddress",
          streetAddress: settings.streetAddress ?? undefined,
          addressLocality: settings.city ?? undefined,
          addressCountry: settings.country,
        }
      : undefined,
    sameAs: settings.social.map((s) => s.url),
  };

  return (
    <html lang={localeLabels[locale as Locale].htmlLang} data-scroll-behavior="smooth" className={`${headingFont.variable} ${bodyFont.variable}`}>
      <head>
        <BrandFonts />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-50 bg-forest-900 px-4 py-3 font-semibold text-fibre-50 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          {t("skipToContent")}
        </a>
        <NextIntlClientProvider>
          <SiteHeader locale={locale} />
          <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
            {children}
          </main>
          <SiteFooter locale={locale} />
        </NextIntlClientProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(organization) }} />
      </body>
    </html>
  );
}
