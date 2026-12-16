import { getFormatter, getTranslations } from "next-intl/server";
import { ArrowRight, Briefcase, CalendarClock, MapPin } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { JobSummary } from "@/lib/content/careers";

export async function JobCard({ job }: { job: JobSummary }) {
  const t = await getTranslations("careers");
  const format = await getFormatter();
  return (
    <li className="group relative border border-ink-900/10 bg-fibre-50 p-6 transition-colors hover:border-ink-900/40 sm:p-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          {job.department ? <p className="eyebrow mb-2">{job.department}</p> : null}
          <h3 className="text-2xl">
            <Link href={`/careers/${job.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
              {job.title}
            </Link>
          </h3>
          {job.summary ? <p className="mt-2 max-w-2xl text-ink-600">{job.summary}</p> : null}
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-600">
            <li className="flex items-center gap-1.5">
              <MapPin className="size-4" aria-hidden="true" />
              <span className="sr-only">{t("location")}: </span>
              {job.location}
            </li>
            <li className="flex items-center gap-1.5">
              <Briefcase className="size-4" aria-hidden="true" />
              <span className="sr-only">{t("type")}: </span>
              {t(`employmentTypes.${job.employmentType}`)}
            </li>
            <li className="flex items-center gap-1.5">
              <CalendarClock className="size-4" aria-hidden="true" />
              {job.applicationDeadline
                ? `${t("deadline")} ${format.dateTime(new Date(`${job.applicationDeadline}T12:00:00Z`), { dateStyle: "long", timeZone: "Africa/Kigali" })}`
                : t("noDeadline")}
            </li>
          </ul>
        </div>
        <span className="inline-flex items-center gap-2 font-semibold text-forest-700" aria-hidden="true">
          {t("viewRole")}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </li>
  );
}
