import type { Metadata } from "next";
import { defaultLocale, enabledLocales, localeLabels, type Locale } from "@/i18n/config";
import { siteUrl } from "@/lib/env";
import { publicStorageUrl } from "@/lib/storage";

/** "/products" in French -> "/fr/products"; English has no prefix. */
export function localizedPath(locale: string, path: string): string {
  const clean = path === "/" ? "" : path;
  return locale === defaultLocale ? clean || "/" : `/${locale}${clean}`;
}

export function absoluteUrl(path: string): string {
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

interface BuildMetadataInput {
  locale: string;
  path: string;
  title: string;
  description?: string | null;
  imagePath?: string | null;
  type?: "website" | "article";
  publishedTime?: string;
  noIndex?: boolean;
}

export function buildMetadata({ locale, path, title, description, imagePath, type = "website", publishedTime, noIndex }: BuildMetadataInput): Metadata {
  const languages: Record<string, string> = {};
  for (const code of enabledLocales) languages[localeLabels[code].htmlLang] = absoluteUrl(localizedPath(code, path));
  languages["x-default"] = absoluteUrl(localizedPath(defaultLocale, path));
  // Pages without their own image use the default sharing image (see app/api/og).
  const ownImage = publicStorageUrl(imagePath ?? null);
  const image = ownImage ?? absoluteUrl(`/api/og/${locale}`);
  const canonical = absoluteUrl(localizedPath(locale, path));

  return {
    title,
    description: description ?? undefined,
    alternates: { canonical, languages },
    openGraph: {
      type,
      url: canonical,
      title,
      description: description ?? undefined,
      siteName: "RE-BANATEX",
      locale: localeLabels[(locale as Locale) in localeLabels ? (locale as Locale) : defaultLocale].ogLocale,
      images: [ownImage ? { url: image } : { url: image, width: 1200, height: 630 }],
      ...(publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: description ?? undefined,
      images: [image],
    },
    ...(noIndex ? { robots: { index: false, follow: true } } : {}),
  };
}

/** Serializes JSON-LD safely for a <script> tag. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
