import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { getTranslations } from "next-intl/server";
import { ContentSection } from "@/components/public/content-section";
import { EmptyState } from "@/components/public/empty-state";
import { JobCard } from "@/components/public/job-card";
import { PageHero } from "@/components/public/page-hero";
import { SocialLinks } from "@/components/public/social-links";
import { SectionHeading } from "@/components/ui/section-heading";
import { isAcceptingApplications, kigaliToday, listOpenJobs } from "@/lib/content/careers";
import { getPage, getSiteSettings } from "@/lib/content/site";
import { cmsPageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/careers">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "nav" });
  return cmsPageMetadata("careers", locale, "/careers", t("careers"));
}

async function OpenPositions({ locale }: { locale: string }) {
  // Deadlines are compared with today's date, so this list is rendered per request.
  await io();
  const t = await getTranslations("careers");
  const today = kigaliToday();
  const jobs = (await listOpenJobs(locale)).filter((job) => isAcceptingApplications(job, today));
  if (!jobs.length) return <EmptyState title={t("noPositions")} description={t("noPositionsHint")} />;
  return (
    <ul className="space-y-4">
      {jobs.map((job) => (
        <JobCard key={job.id} job={job} />
      ))}
    </ul>
  );
}

export default async function CareersPage({ params }: PageProps<"/[locale]/careers">) {
  const { locale } = await params;
  const t = await getTranslations("careers");
  const tNav = await getTranslations("nav");
  const [page, settings] = await Promise.all([getPage("careers", locale), getSiteSettings(locale)]);
  return (
    <>
      <PageHero
        eyebrow={page?.eyebrow}
        title={page?.title ?? tNav("careers")}
        subtitle={page?.subtitle}
        imagePath={page?.heroImagePath}
        imageAlt={page?.title}
        breadcrumbs={[{ label: tNav("careers") }]}
      />
      <section className="container-site py-16 lg:py-20" aria-labelledby="positions-heading">
        <SectionHeading id="positions-heading" title={t("openPositions")} className="mb-10" />
        <Suspense fallback={<div className="h-40 animate-pulse bg-fibre-200" aria-hidden="true" />}>
          <OpenPositions locale={locale} />
        </Suspense>
      </section>
      {page?.sections.map((section, index) => <ContentSection key={section.id} section={section} index={index} />)}
      {settings.social.length ? (
        <section className="container-site pb-16 lg:pb-20" aria-labelledby="careers-follow-heading">
          <h2 id="careers-follow-heading" className="text-base font-semibold text-ink-950">
            {t("followTitle")}
          </h2>
          <p className="mt-1 max-w-xl text-sm text-ink-600">{t("followLead")}</p>
          <SocialLinks links={settings.social} className="mt-4" />
        </section>
      ) : null}
    </>
  );
}
