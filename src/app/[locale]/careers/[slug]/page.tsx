import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { io } from "next/cache";
import { getFormatter, getTranslations } from "next-intl/server";
import { ApplicationForm } from "@/components/forms/application-form";
import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { RichText } from "@/components/ui/rich-text";
import { getJob, isAcceptingApplications } from "@/lib/content/careers";
import { getSiteSettings } from "@/lib/content/site";
import { buildMetadata, jsonLd } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/careers/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const job = await getJob(slug, locale);
  if (!job) return { title: "Not found", robots: { index: false } };
  return buildMetadata({ locale, path: `/careers/${job.slug}`, title: job.title, description: job.summary });
}

const EMPLOYMENT_TYPE_SCHEMA: Record<string, string> = {
  full_time: "FULL_TIME",
  part_time: "PART_TIME",
  contract: "CONTRACTOR",
  internship: "INTERN",
  apprenticeship: "INTERN",
  temporary: "TEMPORARY",
};

async function JobDetails({ params }: Pick<PageProps<"/[locale]/careers/[slug]">, "params">) {
  const { locale, slug } = await params;
  const [job, settings] = await Promise.all([getJob(slug, locale), getSiteSettings(locale)]);
  if (!job) notFound();
  const t = await getTranslations("careers");
  const tNav = await getTranslations("nav");
  const format = await getFormatter();
  // The deadline is compared with today's date, so it is evaluated per request.
  await io();
  const accepting = isAcceptingApplications(job);
  const deadline = job.applicationDeadline
    ? format.dateTime(new Date(`${job.applicationDeadline}T12:00:00Z`), { dateStyle: "long", timeZone: "Africa/Kigali" })
    : t("noDeadline");

  const structured = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: job.description,
    datePosted: job.publishedAt ?? undefined,
    validThrough: job.applicationDeadline ? `${job.applicationDeadline}T23:59:59+02:00` : undefined,
    employmentType: EMPLOYMENT_TYPE_SCHEMA[job.employmentType],
    hiringOrganization: { "@type": "Organization", name: settings.companyName },
    jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: job.location, addressCountry: "RW" } },
  };

  const facts = [
    { label: t("location"), value: job.location },
    { label: t("type"), value: t(`employmentTypes.${job.employmentType}`) },
    ...(job.department ? [{ label: t("department"), value: job.department }] : []),
    { label: t("deadline"), value: deadline },
  ];

  return (
    <>
      {accepting ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured) }} /> : null}
      <section className="border-b border-ink-900/10 bg-fibre-100">
        <div className="container-site py-12 lg:py-16">
          <Breadcrumbs items={[{ label: tNav("careers"), href: "/careers" }, { label: job.title }]} className="mb-8" />
          <h1 className="max-w-4xl text-4xl leading-tight sm:text-5xl">{job.title}</h1>
          {job.summary ? <p className="mt-5 max-w-2xl text-lg text-ink-600">{job.summary}</p> : null}
          <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt className="text-xs font-semibold tracking-wide text-ink-500 uppercase">{fact.label}</dt>
                <dd className="mt-1 font-medium">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <div className="container-site grid gap-14 py-14 lg:grid-cols-12 lg:py-20">
        <div className="space-y-10 lg:col-span-7">
          <RichText content={job.description} />
          {job.responsibilities ? (
            <section aria-labelledby="responsibilities-heading">
              <h2 id="responsibilities-heading" className="mb-4 text-2xl">{t("responsibilities")}</h2>
              <RichText content={job.responsibilities} />
            </section>
          ) : null}
          {job.requirements ? (
            <section aria-labelledby="requirements-heading">
              <h2 id="requirements-heading" className="mb-4 text-2xl">{t("requirements")}</h2>
              <RichText content={job.requirements} />
            </section>
          ) : null}
          {job.benefits ? (
            <section aria-labelledby="benefits-heading">
              <h2 id="benefits-heading" className="mb-4 text-2xl">{t("benefits")}</h2>
              <RichText content={job.benefits} />
            </section>
          ) : null}
        </div>
        <section id="apply" className="scroll-mt-24 lg:col-span-5" aria-labelledby="apply-heading">
          <div className="border border-ink-900/10 bg-fibre-50 p-6 sm:p-8 lg:sticky lg:top-24">
            <h2 id="apply-heading" className="mb-6 text-2xl">{t("applyTitle")}</h2>
            {accepting ? <ApplicationForm jobId={job.id} /> : <p className="text-ink-700">{t("closed")}</p>}
          </div>
        </section>
      </div>
    </>
  );
}

export default function JobPage({ params }: PageProps<"/[locale]/careers/[slug]">) {
  return (
    <Suspense fallback={<div className="container-site h-96 py-16" aria-hidden="true"><div className="h-full animate-pulse bg-fibre-200" /></div>}>
      <JobDetails params={params} />
    </Suspense>
  );
}
