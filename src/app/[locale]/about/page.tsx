import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ContentSection } from "@/components/public/content-section";
import { PageHero } from "@/components/public/page-hero";
import { ContentImage } from "@/components/ui/content-image";
import { ContentIcon } from "@/components/ui/icon";
import { SectionHeading } from "@/components/ui/section-heading";
import { getCompanyValues, getMilestones, getPartners, getTeamMembers } from "@/lib/content/company";
import { getPage } from "@/lib/content/site";
import { cmsPageMetadata } from "@/lib/page-metadata";
import { PartnerList } from "@/components/public/partner-list";

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "nav" });
  return cmsPageMetadata("about", locale, "/about", t("about"));
}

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

  return (
    <>
      <PageHero
        eyebrow={page?.eyebrow}
        title={page?.title ?? tNav("about")}
        subtitle={page?.subtitle}
        imagePath={page?.heroImagePath}
        imageAlt={page?.title}
        breadcrumbs={[{ label: tNav("about") }]}
      />

      {page?.sections.map((section, index) => <ContentSection key={section.id} section={section} index={index} />)}

      {values.length ? (
        <section className="bg-fibre-100 py-16 lg:py-24" aria-labelledby="values-heading">
          <div className="container-site">
            <SectionHeading id="values-heading" title={t("valuesTitle")} className="mb-12" />
            <ul className="grid gap-px bg-ink-200 sm:grid-cols-2 lg:grid-cols-4">
              {values.map((value) => (
                <li key={value.id} className="bg-fibre-50 p-7">
                  <ContentIcon name={value.icon} className="size-7 text-leaf-600" />
                  <h3 className="mt-6 text-xl">{value.title}</h3>
                  {value.description ? <p className="mt-2 leading-relaxed text-ink-600">{value.description}</p> : null}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {milestones.length ? (
        <section className="py-16 lg:py-24" aria-labelledby="milestones-heading">
          <div className="container-site grid gap-12 lg:grid-cols-12">
            <SectionHeading id="milestones-heading" title={t("milestonesTitle")} className="lg:col-span-4" />
            <ol className="relative border-l border-ink-300 lg:col-span-8">
              {milestones.map((milestone) => (
                <li key={milestone.id} className="relative pb-10 pl-8 last:pb-0">
                  <span className="absolute top-1.5 -left-[5px] size-2.5 rounded-full bg-forest-700" aria-hidden="true" />
                  <p className="font-display text-2xl text-forest-800">{milestone.year}</p>
                  <h3 className="mt-1 text-lg">{milestone.title}</h3>
                  {milestone.description ? <p className="mt-2 max-w-2xl leading-relaxed text-ink-600">{milestone.description}</p> : null}
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {team.length ? (
        <section className="bg-fibre-100 py-16 lg:py-24" aria-labelledby="team-heading">
          <div className="container-site">
            <SectionHeading id="team-heading" title={t("teamTitle")} className="mb-12" />
            <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {team.map((member) => (
                <li key={member.id}>
                  <ContentImage path={member.photoPath} alt={member.fullName} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" ratio="aspect-[4/5]" />
                  <h3 className="mt-4 text-xl">{member.fullName}</h3>
                  <p className="text-sm font-semibold text-leaf-600">{member.roleTitle}</p>
                  {member.bio ? <p className="mt-2 text-sm leading-relaxed text-ink-600">{member.bio}</p> : null}
                  {member.linkedinUrl ? (
                    <a href={member.linkedinUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm font-semibold text-forest-700 underline underline-offset-4">
                      LinkedIn
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {partners.length ? <PartnerList title={t("partnersTitle")} partners={partners} /> : null}
    </>
  );
}
