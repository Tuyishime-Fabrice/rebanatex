import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getPublicClient } from "@/lib/supabase/public";
import { TAGS } from "./tags";
import { localesFor, logQueryError, pickTranslation } from "./translate";

export interface SiteSettings {
  companyName: string;
  legalName: string | null;
  contactEmail: string | null;
  salesEmail: string | null;
  careersEmail: string | null;
  phone: string | null;
  whatsappNumber: string | null;
  streetAddress: string | null;
  city: string | null;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
  mapEmbedUrl: string | null;
  social: { label: "Facebook" | "Instagram" | "LinkedIn" | "X" | "YouTube" | "TikTok"; url: string }[];
  logoPath: string | null;
  defaultOgImagePath: string | null;
  tagline: string | null;
  footerAbout: string | null;
  openingHours: string | null;
  addressNote: string | null;
  announcement: { text: string; label: string | null; href: string | null } | null;
  deliveryNote: string | null;
}

const EMPTY_SETTINGS: SiteSettings = {
  companyName: "RE-BANATEX",
  legalName: null,
  contactEmail: null,
  salesEmail: null,
  careersEmail: null,
  phone: null,
  whatsappNumber: null,
  streetAddress: null,
  city: null,
  country: null,
  latitude: null,
  longitude: null,
  mapEmbedUrl: null,
  social: [],
  logoPath: null,
  defaultOgImagePath: null,
  tagline: null,
  footerAbout: null,
  openingHours: null,
  addressNote: null,
  announcement: null,
  deliveryNote: null,
};

export async function getSiteSettings(locale: string): Promise<SiteSettings> {
  "use cache";
  cacheLife("content");
  cacheTag(TAGS.settings);

  const supabase = getPublicClient();
  if (!supabase) return EMPTY_SETTINGS;

  const [{ data, error }, { data: translations, error: trError }] = await Promise.all([
    supabase
      .from("site_settings")
      .select(
        "company_name, legal_name, contact_email, sales_email, careers_email, phone, whatsapp_number, street_address, city, country, latitude, longitude, map_embed_url, facebook_url, instagram_url, linkedin_url, x_url, youtube_url, tiktok_url, logo_path, default_og_image_path, announcement_href",
      )
      .maybeSingle(),
    supabase
      .from("site_settings_translations")
      .select("locale, tagline, footer_about, opening_hours, address_note, announcement, announcement_label, delivery_note")
      .in("locale", localesFor(locale)),
  ]);
  logQueryError("site_settings", error ?? trError);
  if (!data) return EMPTY_SETTINGS;

  const tr = pickTranslation(translations, locale);
  const social: SiteSettings["social"] = [];
  const push = (label: SiteSettings["social"][number]["label"], url: string | null) => {
    if (url) social.push({ label, url });
  };
  push("Facebook", data.facebook_url);
  push("Instagram", data.instagram_url);
  push("LinkedIn", data.linkedin_url);
  push("X", data.x_url);
  push("YouTube", data.youtube_url);
  push("TikTok", data.tiktok_url);

  return {
    companyName: data.company_name,
    legalName: data.legal_name,
    contactEmail: data.contact_email,
    salesEmail: data.sales_email,
    careersEmail: data.careers_email,
    phone: data.phone,
    whatsappNumber: data.whatsapp_number,
    streetAddress: data.street_address,
    city: data.city,
    country: data.country,
    latitude: data.latitude,
    longitude: data.longitude,
    mapEmbedUrl: data.map_embed_url,
    social,
    logoPath: data.logo_path,
    defaultOgImagePath: data.default_og_image_path,
    tagline: tr?.tagline ?? null,
    footerAbout: tr?.footer_about ?? null,
    openingHours: tr?.opening_hours ?? null,
    addressNote: tr?.address_note ?? null,
    announcement: tr?.announcement ? { text: tr.announcement, label: tr.announcement_label ?? null, href: data.announcement_href } : null,
    deliveryNote: tr?.delivery_note ?? null,
  };
}

export interface NavItem {
  id: string;
  href: string;
  label: string;
  isExternal: boolean;
}

export type NavMenus = Record<"header" | "footer-company" | "footer-products" | "footer-support" | "legal", NavItem[]>;

export async function getNavigation(locale: string): Promise<NavMenus> {
  "use cache";
  cacheLife("content");
  cacheTag(TAGS.navigation);

  const menus: NavMenus = { header: [], "footer-company": [], "footer-products": [], "footer-support": [], legal: [] };
  const supabase = getPublicClient();
  if (!supabase) return menus;

  const { data, error } = await supabase
    .from("navigation_items")
    .select("id, menu, href, is_external, sort_order, parent_id, navigation_item_translations(locale, label)")
    .eq("is_visible", true)
    .is("parent_id", null)
    .in("navigation_item_translations.locale", localesFor(locale))
    .order("sort_order");
  logQueryError("navigation_items", error);

  for (const item of data ?? []) {
    const label = pickTranslation(item.navigation_item_translations, locale)?.label;
    if (!label || !(item.menu in menus)) continue;
    menus[item.menu as keyof NavMenus].push({ id: item.id, href: item.href, label, isExternal: Boolean(item.is_external) });
  }
  return menus;
}

export interface PageSection {
  id: string;
  key: string;
  layout: "text-image" | "image-text" | "text" | "quote" | "cta" | "feature";
  imagePath: string | null;
  ctaHref: string | null;
  eyebrow: string | null;
  heading: string | null;
  body: string | null;
  ctaLabel: string | null;
  imageAlt: string | null;
}

export interface PageContent {
  key: string;
  title: string;
  eyebrow: string | null;
  subtitle: string | null;
  body: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  heroImagePath: string | null;
  ogImagePath: string | null;
  sections: PageSection[];
}

export async function getPage(key: string, locale: string): Promise<PageContent | null> {
  "use cache";
  cacheLife("content");
  cacheTag(TAGS.pages, `${TAGS.pages}:${key}`);

  const supabase = getPublicClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("pages")
    .select(
      `key, hero_image_path, og_image_path,
       page_translations(locale, title, eyebrow, subtitle, body, meta_title, meta_description),
       page_sections(id, key, layout, image_path, cta_href, sort_order, is_published,
         page_section_translations(locale, eyebrow, heading, body, cta_label, image_alt))`,
    )
    .eq("key", key)
    .eq("is_published", true)
    .in("page_translations.locale", localesFor(locale))
    .in("page_sections.page_section_translations.locale", localesFor(locale))
    .maybeSingle();
  logQueryError(`pages(${key})`, error);
  if (!data) return null;

  const tr = pickTranslation(data.page_translations, locale);
  if (!tr) return null;

  const sections = (data.page_sections ?? [])
    .filter((section) => section.is_published)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((section): PageSection => {
      const str = pickTranslation(section.page_section_translations, locale);
      return {
        id: section.id,
        key: section.key,
        layout: section.layout as PageSection["layout"],
        imagePath: section.image_path,
        ctaHref: section.cta_href,
        eyebrow: str?.eyebrow ?? null,
        heading: str?.heading ?? null,
        body: str?.body ?? null,
        ctaLabel: str?.cta_label ?? null,
        imageAlt: str?.image_alt ?? null,
      };
    });

  return {
    key: data.key,
    title: tr.title,
    eyebrow: tr.eyebrow,
    subtitle: tr.subtitle,
    body: tr.body,
    metaTitle: tr.meta_title,
    metaDescription: tr.meta_description,
    heroImagePath: data.hero_image_path,
    ogImagePath: data.og_image_path,
    sections,
  };
}
