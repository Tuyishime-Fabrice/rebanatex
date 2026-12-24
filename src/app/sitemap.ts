import { getPage } from "@/lib/content/site";
import type { MetadataRoute } from "next";
import { defaultLocale, enabledLocales, localeLabels } from "@/i18n/config";
import { getAllProductSlugs } from "@/lib/content/catalog";
import { listOpenJobs } from "@/lib/content/careers";
import { getAllPostSlugs } from "@/lib/content/news";
import { getGalleryItems } from "@/lib/content/company";
import { absoluteUrl, localizedPath } from "@/lib/seo";

const STATIC_PATHS: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/products", priority: 0.9, changeFrequency: "weekly" },
  { path: "/business", priority: 0.9, changeFrequency: "monthly" },
  { path: "/about", priority: 0.8, changeFrequency: "monthly" },
  { path: "/process", priority: 0.7, changeFrequency: "monthly" },
  { path: "/materials", priority: 0.7, changeFrequency: "monthly" },
  { path: "/sustainability", priority: 0.7, changeFrequency: "monthly" },
  { path: "/gallery", priority: 0.6, changeFrequency: "monthly" },
  { path: "/news", priority: 0.6, changeFrequency: "weekly" },
  { path: "/careers", priority: 0.6, changeFrequency: "weekly" },
  { path: "/visit", priority: 0.6, changeFrequency: "yearly" },
  { path: "/contact", priority: 0.7, changeFrequency: "yearly" },
  { path: "/faq", priority: 0.5, changeFrequency: "monthly" },
  { path: "/privacy", priority: 0.2, changeFrequency: "yearly" },
];

/** One entry per page in the default language, with alternates for every enabled language. */
function entry(path: string, extra: Omit<MetadataRoute.Sitemap[number], "url" | "alternates">): MetadataRoute.Sitemap[number] {
  const languages: Record<string, string> = {};
  if (enabledLocales.length > 1) for (const locale of enabledLocales) languages[localeLabels[locale].htmlLang] = absoluteUrl(localizedPath(locale, path));
  return { url: absoluteUrl(localizedPath(defaultLocale, path)), ...(enabledLocales.length > 1 ? { alternates: { languages } } : {}), ...extra };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, posts, jobs, gallery] = await Promise.all([
    getAllProductSlugs(),
    getAllPostSlugs(),
    listOpenJobs(defaultLocale),
    getGalleryItems(defaultLocale, { limit: 1 }),
  ]);
  // Gallery and News are listed only once they have content, so empty pages are not advertised to search engines.
  const empty = new Set([...(gallery.length ? [] : ["/gallery"]), ...(posts.length ? [] : ["/news"])]);
  const entries: MetadataRoute.Sitemap = [];
  for (const item of STATIC_PATHS) {
    if (!empty.has(item.path)) entries.push(entry(item.path, { changeFrequency: item.changeFrequency, priority: item.priority }));
  }
  // Terms, Returns and Delivery are listed only once published.
  for (const key of ["terms", "returns", "delivery"] as const) {
    if (await getPage(key, defaultLocale)) entries.push(entry(`/${key}`, { changeFrequency: "yearly", priority: 0.2 }));
  }
  for (const product of products) entries.push(entry(`/products/${product.slug}`, { lastModified: product.updatedAt, changeFrequency: "monthly", priority: 0.8 }));
  for (const post of posts) entries.push(entry(`/news/${post.slug}`, { lastModified: post.updatedAt, changeFrequency: "yearly", priority: 0.5 }));
  for (const job of jobs) entries.push(entry(`/careers/${job.slug}`, { changeFrequency: "weekly", priority: 0.5 }));
  return entries;
}
