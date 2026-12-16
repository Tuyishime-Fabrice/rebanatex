import "server-only";
import type { Metadata } from "next";
import { getPage } from "@/lib/content/site";
import { buildMetadata } from "@/lib/seo";

/** Metadata for a CMS-backed page, using its SEO fields with sensible fallbacks. */
export async function cmsPageMetadata(key: string, locale: string, path: string, fallbackTitle: string): Promise<Metadata> {
  const page = await getPage(key, locale);
  return buildMetadata({
    locale,
    path,
    title: page?.metaTitle ?? page?.title ?? fallbackTitle,
    description: page?.metaDescription ?? page?.subtitle,
    imagePath: page?.ogImagePath ?? page?.heroImagePath,
  });
}
