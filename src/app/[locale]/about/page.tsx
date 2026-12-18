import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { getTranslations } from "next-intl/server";
import { ArrowUpRight, Eye, Leaf, Target } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { ArrowButtonLink, Eyebrow } from "@/components/ui/action-link";
import { ContentImage } from "@/components/ui/content-image";
import { RichText } from "@/components/ui/rich-text";
import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { ContentSection } from "@/components/public/content-section";
import { SectionHeader, SplitHero } from "@/components/public/design-sections";
import { PartnerList } from "@/components/public/partner-list";
import { TeamGrid } from "@/components/public/team-grid";
import { getCompanyValues, getMilestones, getPartners, getTeamMembers, type CompanyValue } from "@/lib/content/company";
import { isAcceptingApplications, kigaliToday, listOpenJobs } from "@/lib/content/careers";
import { getPage, type PageSection } from "@/lib/content/site";
import { cmsPageMetadata } from "@/lib/page-metadata";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "nav" });
  return cmsPageMetadata("about", locale, "/about", t("about"));
}

const PLACED = new Set(["story", "founder", "approach", "mission", "vision", "values"]);
const PRINCIPLE_TONES = ["bg-fibre-100", "bg-cream", "bg-leaf-100", "bg-fibre-100", "border border-fibre-200 bg-white"];

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  const t = await getTranslations("about");
  const tNav = await getTranslations("nav");
  const [page, values, milestones, team, partners] = await Promise.all([
    getPage("about", locale),
    getCompanyValues(locale),
    getMilestones(locale),
    getTeamMembers(locale),
    getPartners(locale),
  ]);
  const section = (key: string) => page?.sections.find((item) => item.key === key);
  const story = section("story");
  const founder = section("founder");
  const approach = section("approach");
  const purpose = (["mission", "vision", "values"] as const).flatMap((key) => {
    const item = section(key);
    return item ? [{ key, item }] : [];
  });

  return (
    <>
      <SplitHero
        title={page?.title ?? tNav("about")}
        subtitle={page?.subtitle}
        imagePath={page?.heroImagePath ?? null}
        imageAlt={page?.title}
        breadcrumbs={<Breadcrumbs items={[{ label: tNav("about") }]} />}
        variant="statement"
      />

      {story ? (
        <section className="pt-8 pb-16 lg:pb-24" aria-labelledby="story-heading">
          <div className="container-site grid gap-8 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:gap-20">
            <div className="flex flex-col gap-2.5">
              {story.eyebrow ? <Eyebrow>{story.eyebrow}</Eyebrow> : null}
              <h2 id="story-heading" className="heading-3 title-case">
                {story.heading}
              </h2>
            </div>
            <RichText content={story.body} className="gap-x-10 text-[0.9375rem] sm:columns-2 [&>*]:break-inside-avoid [&>*+*]:mt-0 [&>p]:mb-5" />
          </div>
        </section>
      ) : null}

      {founder ? <FounderStory section={founder} label={t("founderStory")} /> : null}

      {values.length || approach ? <Principles values={values} approach={approach} eyebrow={t("standFor")} principleLabel={t("principle")} /> : null}

      {purpose.length ? (
        <section className="bg-fibre-100 py-16 lg:py-24" aria-labelledby="purpose-heading">
          <div className="container-site">
            <div className="flex flex-col items-center gap-3 text-center">
              <Eyebrow>{t("principlesEyebrow")}</Eyebrow>
              <h2 id="purpose-heading" className="heading-2 title-case">
                {t("purposeTitle")}
              </h2>
            </div>
            <ul className="mt-12 grid divide-y divide-fibre-300 md:grid-cols-3 md:divide-x md:divide-y-0">
              {purpose.map(({ key, item }) => {
                const Icon = key === "mission" ? Target : key === "vision" ? Eye : Leaf;
                return (
                  <li key={key} className="flex flex-col items-center px-6 py-8 text-center md:py-2">
                    <Icon className="size-7 text-forest-900" aria-hidden="true" />
                    <h3 className="mt-5 font-display text-[1.375rem] font-medium">{item.heading}</h3>
                    {item.body ? <p className="mt-3 max-w-xs text-sm leading-[1.6] text-ink-600">{item.body}</p> : null}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      ) : null}

      {milestones.length ? (
        <section className="py-16 lg:py-24" aria-labelledby="milestones-heading">
          <div className="container-site grid gap-12 lg:grid-cols-12">
            <h2 id="milestones-heading" className="heading-2 title-case lg:col-span-4">
              {t("milestonesTitle")}
            </h2>
            <ol className="relative border-l border-fibre-300 lg:col-span-8">
              {milestones.map((milestone) => (
                <li key={milestone.id} className="relative pb-10 pl-8 last:pb-0">
                  <span className="absolute top-2 -left-[5px] size-2.5 rounded-full bg-sprout ring-4 ring-fibre-50" aria-hidden="true" />
                  <p className="font-display text-2xl font-medium text-forest-900">{milestone.year}</p>
                  <h3 className="mt-1 font-display text-lg font-medium">{milestone.title}</h3>
                  {milestone.description ? <p className="mt-2 max-w-2xl text-[0.9375rem] leading-[1.6] text-ink-600">{milestone.description}</p> : null}
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {team.length ? (
        <section className="py-16 lg:py-24" aria-labelledby="team-heading">
          <div className="container-site">
            <SectionHeader
              id="team-heading"
              eyebrow={t("teamEyebrow")}
              title={t("teamTitle")}
              action={<ArrowButtonLink href="/careers">{t("joinTeam")}</ArrowButtonLink>}
              className="mb-10"
            />
            <TeamGrid members={team} />
          </div>
        </section>
      ) : null}

      <Suspense fallback={null}>
        <CareersTeaser locale={locale} />
      </Suspense>

      {partners.length ? <PartnerList title={t("partnersTitle")} partners={partners} /> : null}

      {page?.sections
        .filter((item) => !PLACED.has(item.key))
        .map((item, index) => <ContentSection key={item.id} section={item} index={index} />)}
    </>
  );
}

function FounderStory({ section, label }: { section: PageSection; label: string }) {
  return (
    <section className="bg-white py-16 lg:py-20">
      <div className="container-site grid items-center gap-10 lg:grid-cols-[600fr_620fr] lg:gap-[60px]">
        <ContentImage path={section.imagePath} alt={section.imageAlt ?? section.heading ?? ""} sizes="(min-width: 1024px) 600px, 100vw" ratio="aspect-[600/620]" className="rounded-md" />
        <div>
          <Eyebrow>{section.eyebrow ?? label}</Eyebrow>
          {section.heading ? <h2 className="heading-2 title-case mt-2.5">{section.heading}</h2> : null}
          <RichText content={section.body} className="mt-5 text-[0.9375rem]" />
        </div>
      </div>
    </section>
  );
}

function Principles({ values, approach, eyebrow, principleLabel }: { values: CompanyValue[]; approach: PageSection | undefined; eyebrow: string; principleLabel: string }) {
  return (
    <section className="py-16 lg:py-24" aria-label={eyebrow}>
      <div className="container-site">
        <Eyebrow>{eyebrow}</Eyebrow>
        <ul className="mt-8 grid auto-rows-[minmax(220px,auto)] gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {approach ? (
            <li className="flex flex-col justify-between gap-8 rounded-md bg-forest-900 p-6 text-cream">
              <div>
                {approach.eyebrow ? <p className="text-[0.6875rem] tracking-[0.12em] text-mist uppercase">{approach.eyebrow}</p> : null}
                <p className="mt-3 font-display text-[1.375rem] leading-snug font-medium">{approach.heading}</p>
              </div>
              {approach.ctaHref && approach.ctaLabel ? (
                <Link href={approach.ctaHref} className="inline-flex h-9 items-center gap-2 self-start rounded-full bg-sprout pr-1.5 pl-4 text-xs font-medium text-forest-900 hover:bg-sprout-600">
                  {approach.ctaLabel}
                  <span className="grid size-6 place-items-center rounded-full bg-forest-900 text-cream">
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </span>
                </Link>
              ) : null}
            </li>
          ) : null}
          {approach?.imagePath ? (
            <li className="hidden overflow-hidden rounded-md sm:block lg:order-last">
              <ContentImage path={approach.imagePath} alt={approach.imageAlt ?? ""} sizes="(min-width: 1024px) 25vw, 50vw" ratio="h-full min-h-[220px]" />
            </li>
          ) : null}
          {values.map((value, index) => (
            <li key={value.id} className={cn("flex flex-col justify-between gap-8 rounded-md p-6", PRINCIPLE_TONES[index % PRINCIPLE_TONES.length])}>
              <p className="text-[0.6875rem] tracking-[0.12em] text-ink-500 uppercase">
                {principleLabel} {String(index + 1).padStart(2, "0")} · {value.title}
              </p>
              {value.description ? <p className="font-display text-[1.375rem] leading-snug font-medium text-forest-900">{value.description}</p> : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

async function CareersTeaser({ locale }: { locale: string }) {
  await io(); // deadlines depend on today's date
  const t = await getTranslations("about");
  const tCareers = await getTranslations("careers");
  const today = kigaliToday();
  const jobs = (await listOpenJobs(locale)).filter((job) => isAcceptingApplications(job, today)).slice(0, 2);
  if (!jobs.length) return null;
  return (
    <section className="pb-16 lg:pb-24" aria-labelledby="careers-heading">
      <div className="container-site grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,600px)] lg:items-start">
        <div className="flex flex-col gap-3">
          <Eyebrow>{t("careersEyebrow")}</Eyebrow>
          <h2 id="careers-heading" className="heading-2 title-case">
            {t("careersTitle")}
          </h2>
          <p className="max-w-sm text-[0.9375rem] leading-[1.6] text-ink-600">{t("careersLead")}</p>
        </div>
        <ul className="flex flex-col gap-4">
          {jobs.map((job) => (
            <li key={job.id}>
              <Link href={`/careers/${job.slug}`} className="group flex items-start justify-between gap-6 rounded-md bg-fibre-100 p-6 transition-colors hover:bg-fibre-200">
                <div>
                  <h3 className="font-display text-xl font-medium">{job.title}</h3>
                  <p className="mt-3 flex flex-wrap gap-1.5">
                    <span className="tag bg-white">{tCareers(`employmentTypes.${job.employmentType}`)}</span>
                    <span className="tag bg-white">{job.location}</span>
                  </p>
                  {job.summary ? <p className="mt-3 text-sm leading-[1.6] text-ink-600">{job.summary}</p> : null}
                </div>
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-forest-900 text-sprout transition-transform group-hover:rotate-45" aria-hidden="true">
                  <ArrowUpRight className="size-4" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
