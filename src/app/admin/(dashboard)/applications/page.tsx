import type { Metadata } from "next";
import Link from "next/link";
import { FilterBar } from "@/components/admin/filter-bar";
import { AdminPagination, EmptyRow, PageHeader, StatusBadge, Table, ilikeTerm, pageParam, stringParam } from "@/components/admin/ui";
import { formatDateTime, humanize } from "@/lib/admin/format";
import { requireStaff } from "@/lib/auth/session";
import { Constants } from "@/lib/supabase/database.types";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Enums } from "@/lib/supabase/types";

export const metadata: Metadata = { title: "Applications" };
const PER_PAGE = 25;
const STATUSES = Constants.public.Enums.application_status;

export default async function ApplicationsPage({ searchParams }: PageProps<"/admin/applications">) {
  await requireStaff("recruitment");
  const params = await searchParams;
  const q = stringParam(params.q);
  const status = stringParam(params.status);
  const job = stringParam(params.job);
  const page = pageParam(params.page);
  const supabase = await createSupabaseServerClient();

  const { data: jobs } = await supabase.from("job_openings").select("id, slug, status, job_opening_translations(locale, title)").order("created_at", { ascending: false });
  const jobTitle = (id: string) => {
    const opening = jobs?.find((item) => item.id === id);
    return opening?.job_opening_translations.find((tr) => tr.locale === "en")?.title ?? opening?.job_opening_translations[0]?.title ?? opening?.slug ?? "—";
  };

  let query = supabase
    .from("job_applications")
    .select("id, reference, full_name, email, status, job_opening_id, created_at, job_application_files(count)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
  if (status && (STATUSES as readonly string[]).includes(status)) query = query.eq("status", status as Enums<"application_status">);
  if (job && /^[0-9a-f-]{36}$/i.test(job)) query = query.eq("job_opening_id", job);
  if (q) {
    const term = ilikeTerm(q);
    query = query.or(`full_name.ilike.${term},email.ilike.${term},reference.ilike.${term}`);
  }
  const { data, count, error } = await query;

  return (
    <>
      <PageHeader title="Applications" description="Applications submitted through the careers pages. Documents are private and open through short-lived links." />
      <FilterBar
        basePath="/admin/applications"
        search={{ value: q, placeholder: "Name, email or reference" }}
        selects={[
          { name: "status", label: "Status", value: status, options: STATUSES.map((value) => ({ value, label: humanize(value) })) },
          { name: "job", label: "Position", value: job, options: (jobs ?? []).map((item) => ({ value: item.id, label: `${jobTitle(item.id)}${item.status === "open" ? "" : ` (${item.status})`}` })) },
        ]}
      />
      {error ? <p className="mb-4 text-sm text-danger-700" role="alert">The applications could not be loaded: {error.message}</p> : null}
      <Table>
        <thead>
          <tr>
            <th>Applicant</th>
            <th>Position</th>
            <th>Documents</th>
            <th>Status</th>
            <th>Received</th>
          </tr>
        </thead>
        <tbody>
          {data?.length ? (
            data.map((row) => (
              <tr key={row.id}>
                <td>
                  <Link href={`/admin/applications/${row.id}`} className={`text-forest-700 hover:underline ${row.status === "received" ? "font-semibold" : ""}`}>
                    {row.full_name}
                  </Link>
                  <span className="block text-xs text-ink-500">{row.reference} · {row.email}</span>
                </td>
                <td>{jobTitle(row.job_opening_id)}</td>
                <td>{row.job_application_files[0]?.count ?? 0}</td>
                <td><StatusBadge status={row.status} /></td>
                <td className="whitespace-nowrap text-ink-600">{formatDateTime(row.created_at)}</td>
              </tr>
            ))
          ) : (
            <EmptyRow colSpan={5}>{q || status || job ? "No applications match these filters." : "No applications have been received yet."}</EmptyRow>
          )}
        </tbody>
      </Table>
      <AdminPagination page={page} total={count ?? 0} perPage={PER_PAGE} basePath="/admin/applications" query={{ q, status, job }} />
    </>
  );
}
