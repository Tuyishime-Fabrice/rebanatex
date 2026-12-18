import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { businessServices, companyValues, faqs, impactMetrics, milestones, partners, processSteps, teamMembers, testimonials } from "@/content/company";
import { getPublicClient } from "@/lib/supabase/public";
import type { Enums } from "@/lib/supabase/types";
import type { BusinessService, CompanyValue, Faq, ImpactMetric, Milestone, Partner, ProcessStep, TeamMember, Testimonial } from "./types";
import { TAGS } from "./tags";
import { localesFor, logQueryError, pickTranslation } from "./translate";

export type { BusinessService, CompanyValue, Faq, ImpactMetric, Milestone, Partner, ProcessStep, TeamMember, Testimonial } from "./types";

/*
 * Company content is kept in code (src/content/company.ts). Only the gallery,
 * which staff add to over time, is read from Supabase.
 */

export async function getProcessSteps(_locale: string): Promise<ProcessStep[]> {
  return [...processSteps].sort((a, b) => a.stepNumber - b.stepNumber);
}

export async function getCompanyValues(_locale: string): Promise<CompanyValue[]> {
  return companyValues;
}

export async function getMilestones(_locale: string): Promise<Milestone[]> {
  return [...milestones].sort((a, b) => a.year - b.year || (a.month ?? 0) - (b.month ?? 0));
}

export async function getTeamMembers(_locale: string): Promise<TeamMember[]> {
  return teamMembers;
}

export async function getImpactMetrics(_locale: string): Promise<ImpactMetric[]> {
  return impactMetrics;
}

export async function getBusinessServices(_locale: string): Promise<BusinessService[]> {
  return businessServices;
}

export async function getFaqs(_locale: string, category?: string): Promise<Faq[]> {
  return category ? faqs.filter((faq) => faq.category === category) : faqs;
}

export async function getTestimonials(_locale: string): Promise<Testimonial[]> {
  return testimonials;
}

export async function getPartners(_locale: string, kinds?: string[]): Promise<Partner[]> {
  return kinds?.length ? partners.filter((partner) => kinds.includes(partner.kind)) : partners;
}

export type GalleryCategory = Enums<"gallery_category">;
export const GALLERY_CATEGORIES: GalleryCategory[] = [
  "production",
  "raw_materials",
  "manufacturing",
  "products",
  "events",
  "community",
];

export interface GalleryItem {
  id: string;
  category: GalleryCategory;
  imagePath: string;
  width: number | null;
  height: number | null;
  takenOn: string | null;
  altText: string;
  caption: string | null;
}

export async function getGalleryItems(
  locale: string,
  options: { category?: GalleryCategory; featuredOnly?: boolean; limit?: number } = {},
): Promise<GalleryItem[]> {
  "use cache";
  cacheLife("content");
  cacheTag(TAGS.gallery);
  const supabase = getPublicClient();
  if (!supabase) return [];
  let query = supabase
    .from("gallery_items")
    .select("id, category, image_path, width, height, taken_on, gallery_item_translations(locale, alt_text, caption)")
    .eq("is_published", true)
    .in("gallery_item_translations.locale", localesFor(locale))
    .order("sort_order")
    .order("created_at", { ascending: false })
    .limit(options.limit ?? 120);
  if (options.category) query = query.eq("category", options.category);
  if (options.featuredOnly) query = query.eq("is_featured", true);
  const { data, error } = await query;
  logQueryError("gallery_items", error);
  return (data ?? []).flatMap((row) => {
    const tr = pickTranslation(row.gallery_item_translations, locale);
    return tr
      ? [{ id: row.id, category: row.category, imagePath: row.image_path, width: row.width, height: row.height, takenOn: row.taken_on, altText: tr.alt_text, caption: tr.caption }]
      : [];
  });
}
