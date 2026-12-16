import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getPublicClient } from "@/lib/supabase/public";
import type { Enums } from "@/lib/supabase/types";
import { TAGS } from "./tags";
import { localesFor, logQueryError, pickTranslation } from "./translate";

export interface ProcessStep {
  id: string;
  stepNumber: number;
  icon: string;
  imagePath: string | null;
  title: string;
  summary: string | null;
  description: string | null;
  imageAlt: string | null;
}

export async function getProcessSteps(locale: string): Promise<ProcessStep[]> {
  "use cache";
  cacheLife("content");
  cacheTag(TAGS.process);
  const supabase = getPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("process_steps")
    .select("id, step_number, icon, image_path, process_step_translations(locale, title, summary, description, image_alt)")
    .eq("is_published", true)
    .in("process_step_translations.locale", localesFor(locale))
    .order("step_number");
  logQueryError("process_steps", error);
  return (data ?? []).flatMap((row) => {
    const tr = pickTranslation(row.process_step_translations, locale);
    if (!tr) return [];
    return [{
      id: row.id,
      stepNumber: row.step_number,
      icon: row.icon,
      imagePath: row.image_path,
      title: tr.title,
      summary: tr.summary,
      description: tr.description,
      imageAlt: tr.image_alt,
    }];
  });
}

export interface CompanyValue {
  id: string;
  icon: string;
  title: string;
  description: string | null;
}

export async function getCompanyValues(locale: string): Promise<CompanyValue[]> {
  "use cache";
  cacheLife("content");
  cacheTag(TAGS.values);
  const supabase = getPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("company_values")
    .select("id, icon, company_value_translations(locale, title, description)")
    .eq("is_published", true)
    .in("company_value_translations.locale", localesFor(locale))
    .order("sort_order");
  logQueryError("company_values", error);
  return (data ?? []).flatMap((row) => {
    const tr = pickTranslation(row.company_value_translations, locale);
    return tr ? [{ id: row.id, icon: row.icon, title: tr.title, description: tr.description }] : [];
  });
}

export interface Milestone {
  id: string;
  year: number;
  month: number | null;
  imagePath: string | null;
  title: string;
  description: string | null;
}

export async function getMilestones(locale: string): Promise<Milestone[]> {
  "use cache";
  cacheLife("content");
  cacheTag(TAGS.milestones);
  const supabase = getPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("milestones")
    .select("id, year, month, image_path, milestone_translations(locale, title, description)")
    .eq("is_published", true)
    .eq("is_verified", true)
    .in("milestone_translations.locale", localesFor(locale))
    .order("year")
    .order("month", { nullsFirst: true })
    .order("sort_order");
  logQueryError("milestones", error);
  return (data ?? []).flatMap((row) => {
    const tr = pickTranslation(row.milestone_translations, locale);
    return tr
      ? [{ id: row.id, year: row.year, month: row.month, imagePath: row.image_path, title: tr.title, description: tr.description }]
      : [];
  });
}

export interface TeamMember {
  id: string;
  fullName: string;
  photoPath: string | null;
  linkedinUrl: string | null;
  roleTitle: string;
  bio: string | null;
}

export async function getTeamMembers(locale: string): Promise<TeamMember[]> {
  "use cache";
  cacheLife("content");
  cacheTag(TAGS.team);
  const supabase = getPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("team_members")
    .select("id, full_name, photo_path, linkedin_url, team_member_translations(locale, role_title, bio)")
    .eq("is_published", true)
    .in("team_member_translations.locale", localesFor(locale))
    .order("sort_order");
  logQueryError("team_members", error);
  return (data ?? []).flatMap((row) => {
    const tr = pickTranslation(row.team_member_translations, locale);
    return tr
      ? [{ id: row.id, fullName: row.full_name, photoPath: row.photo_path, linkedinUrl: row.linkedin_url, roleTitle: tr.role_title, bio: tr.bio }]
      : [];
  });
}

export interface ImpactMetric {
  id: string;
  value: number;
  unit: string | null;
  icon: string;
  source: string | null;
  asOfDate: string | null;
  label: string;
  description: string | null;
}

/** Only verified, published metrics are ever returned (also enforced by a DB constraint). */
export async function getImpactMetrics(locale: string): Promise<ImpactMetric[]> {
  "use cache";
  cacheLife("content");
  cacheTag(TAGS.impact);
  const supabase = getPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("impact_metrics")
    .select("id, value, unit, icon, source, as_of_date, impact_metric_translations(locale, label, description)")
    .eq("is_published", true)
    .eq("is_verified", true)
    .in("impact_metric_translations.locale", localesFor(locale))
    .order("sort_order");
  logQueryError("impact_metrics", error);
  return (data ?? []).flatMap((row) => {
    const tr = pickTranslation(row.impact_metric_translations, locale);
    return tr
      ? [{ id: row.id, value: Number(row.value), unit: row.unit, icon: row.icon, source: row.source, asOfDate: row.as_of_date, label: tr.label, description: tr.description }]
      : [];
  });
}

export interface BusinessService {
  id: string;
  slug: string;
  icon: string;
  imagePath: string | null;
  inquiryType: string;
  title: string;
  summary: string | null;
  description: string | null;
}

export async function getBusinessServices(locale: string): Promise<BusinessService[]> {
  "use cache";
  cacheLife("content");
  cacheTag(TAGS.services);
  const supabase = getPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("business_services")
    .select("id, slug, icon, image_path, inquiry_type, business_service_translations(locale, title, summary, description)")
    .eq("is_published", true)
    .in("business_service_translations.locale", localesFor(locale))
    .order("sort_order");
  logQueryError("business_services", error);
  return (data ?? []).flatMap((row) => {
    const tr = pickTranslation(row.business_service_translations, locale);
    return tr
      ? [{ id: row.id, slug: row.slug, icon: row.icon, imagePath: row.image_path, inquiryType: row.inquiry_type, title: tr.title, summary: tr.summary, description: tr.description }]
      : [];
  });
}

export interface Faq {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export async function getFaqs(locale: string, category?: string): Promise<Faq[]> {
  "use cache";
  cacheLife("content");
  cacheTag(TAGS.faqs);
  const supabase = getPublicClient();
  if (!supabase) return [];
  let query = supabase
    .from("faqs")
    .select("id, category, faq_translations(locale, question, answer)")
    .eq("is_published", true)
    .in("faq_translations.locale", localesFor(locale))
    .order("category")
    .order("sort_order");
  if (category) query = query.eq("category", category);
  const { data, error } = await query;
  logQueryError("faqs", error);
  return (data ?? []).flatMap((row) => {
    const tr = pickTranslation(row.faq_translations, locale);
    return tr ? [{ id: row.id, category: row.category, question: tr.question, answer: tr.answer }] : [];
  });
}

export interface Testimonial {
  id: string;
  authorName: string;
  authorTitle: string | null;
  organization: string | null;
  photoPath: string | null;
  quote: string;
}

export async function getTestimonials(locale: string): Promise<Testimonial[]> {
  "use cache";
  cacheLife("content");
  cacheTag(TAGS.testimonials);
  const supabase = getPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("testimonials")
    .select("id, author_name, author_title, organization, photo_path, testimonial_translations(locale, quote)")
    .eq("is_published", true)
    .eq("consent_confirmed", true)
    .in("testimonial_translations.locale", localesFor(locale))
    .order("sort_order");
  logQueryError("testimonials", error);
  return (data ?? []).flatMap((row) => {
    const tr = pickTranslation(row.testimonial_translations, locale);
    return tr
      ? [{ id: row.id, authorName: row.author_name, authorTitle: row.author_title, organization: row.organization, photoPath: row.photo_path, quote: tr.quote }]
      : [];
  });
}

export interface Partner {
  id: string;
  name: string;
  kind: string;
  logoPath: string | null;
  websiteUrl: string | null;
  year: number | null;
  description: string | null;
}

export async function getPartners(locale: string, kinds?: string[]): Promise<Partner[]> {
  "use cache";
  cacheLife("content");
  cacheTag(TAGS.partners);
  const supabase = getPublicClient();
  if (!supabase) return [];
  let query = supabase
    .from("partners")
    .select("id, name, kind, logo_path, website_url, year, partner_translations(locale, description)")
    .eq("is_published", true)
    .eq("is_verified", true)
    .in("partner_translations.locale", localesFor(locale))
    .order("sort_order");
  if (kinds?.length) query = query.in("kind", kinds);
  const { data, error } = await query;
  logQueryError("partners", error);
  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    kind: row.kind,
    logoPath: row.logo_path,
    websiteUrl: row.website_url,
    year: row.year,
    description: pickTranslation(row.partner_translations, locale)?.description ?? null,
  }));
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
