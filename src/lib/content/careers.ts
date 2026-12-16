import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getPublicClient } from "@/lib/supabase/public";
import type { Enums } from "@/lib/supabase/types";
import { TAGS } from "./tags";
import { localesFor, logQueryError, pickTranslation } from "./translate";

export type EmploymentType = Enums<"employment_type">;

export interface JobSummary {
  id: string;
  slug: string;
  department: string | null;
  location: string;
  employmentType: EmploymentType;
  positionsCount: number;
  applicationDeadline: string | null;
  publishedAt: string | null;
  title: string;
  summary: string | null;
}

export interface JobDetail extends JobSummary {
  description: string;
  responsibilities: string | null;
  requirements: string | null;
  benefits: string | null;
  updatedAt: string;
}

/** Kigali calendar date (YYYY-MM-DD) for deadline comparisons. */
export function kigaliToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Kigali" }).format(new Date());
}

export function isAcceptingApplications(job: Pick<JobSummary, "applicationDeadline">, today = kigaliToday()): boolean {
  return !job.applicationDeadline || job.applicationDeadline >= today;
}

export async function listOpenJobs(locale: string): Promise<JobSummary[]> {
  "use cache";
  cacheLife("content");
  cacheTag(TAGS.jobs);
  const supabase = getPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("job_openings")
    .select("id, slug, department, location, employment_type, positions_count, application_deadline, published_at, job_opening_translations(locale, title, summary)")
    .eq("status", "open")
    .in("job_opening_translations.locale", localesFor(locale))
    .order("published_at", { ascending: false });
  logQueryError("job_openings", error);
  return (data ?? []).flatMap((row) => {
    const tr = pickTranslation(row.job_opening_translations, locale);
    return tr
      ? [{
          id: row.id, slug: row.slug, department: row.department, location: row.location,
          employmentType: row.employment_type, positionsCount: row.positions_count,
          applicationDeadline: row.application_deadline, publishedAt: row.published_at,
          title: tr.title, summary: tr.summary,
        }]
      : [];
  });
}

export async function getJob(slug: string, locale: string): Promise<JobDetail | null> {
  "use cache";
  cacheLife("content");
  cacheTag(TAGS.jobs, `${TAGS.jobs}:${slug}`);
  const supabase = getPublicClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("job_openings")
    .select("id, slug, department, location, employment_type, positions_count, application_deadline, published_at, updated_at, job_opening_translations(locale, title, summary, description, responsibilities, requirements, benefits)")
    .eq("slug", slug)
    .eq("status", "open")
    .in("job_opening_translations.locale", localesFor(locale))
    .maybeSingle();
  logQueryError(`job(${slug})`, error);
  const tr = pickTranslation(data?.job_opening_translations, locale);
  if (!data || !tr) return null;
  return {
    id: data.id, slug: data.slug, department: data.department, location: data.location,
    employmentType: data.employment_type, positionsCount: data.positions_count,
    applicationDeadline: data.application_deadline, publishedAt: data.published_at, updatedAt: data.updated_at,
    title: tr.title, summary: tr.summary, description: tr.description,
    responsibilities: tr.responsibilities, requirements: tr.requirements, benefits: tr.benefits,
  };
}
