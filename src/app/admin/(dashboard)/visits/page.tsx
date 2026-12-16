import type { Metadata } from "next";
import Link from "next/link";
import { FilterBar } from "@/components/admin/filter-bar";
import { AdminPagination, EmptyRow, PageHeader, StatusBadge, Table, ilikeTerm, pageParam, stringParam } from "@/components/admin/ui";
import { formatDateTime, formatDay, humanize } from "@/lib/admin/format";
import { requireStaff } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Enums } from "@/lib/supabase/types";

export const metadata: Metadata = { title: "Factory visits" };
const PER_PAGE = 25;
const STATUSES: Enums<"tour_status">[] = ["pending", "approved", "rescheduled", "declined", "completed", "cancelled"];

export default async function VisitsPage({ searchParams }: PageProps<"/admin/visits">) {
  await requireStaff("operations");
  const params = await searchParams;
  const q = stringParam(params.q);
  const status = stringParam(params.status);
  const page = pageParam(params.page);
  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("tour_requests")
    .select("id, reference, full_name, organization, visitor_type, visitor_count, preferred_date, confirmed_start, status, created_at", { count: "exact" })
    .order("preferred_date", { ascending: true })
    .range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
  if (status && STATUSES.includes(status as Enums<"tour_status">)) query = query.eq("status", status as Enums<"tour_status">);
  if (q) {
    const term = ilikeTerm(q);
    query = query.or(`reference.ilike.${term},full_name.ilike.${term},organization.ilike.${term},email.ilike.${term}`);
  }
  const { data, count, error } = await query;
  return (
    <>
      <PageHeader title="Factory visits" description="Visit requests are never confirmed automatically. Approve or reschedule each one with a confirmed time." />
      <FilterBar basePath="/admin/visits" search={{ value: q, placeholder: "Reference, name, organisation or email" }} selects={[{ name: "status", label: "Status", value: status, options: STATUSES.map((value) => ({ value, label: humanize(value) })) }]} />
      {error ? <p className="mb-4 text-sm text-danger-700" role="alert">The visits could not be loaded: {error.message}</p> : null}
      <Table>
        <thead>
          <tr>
            <th>Reference</th>
            <th>Visitor</th>
            <th>Group</th>
            <th>Requested date</th>
            <th>Confirmed</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {data?.length ? (
            data.map((row) => (
              <tr key={row.id}>
                <td className="font-mono text-xs">
                  <Link href={`/admin/visits/${row.id}`} className="font-semibold text-forest-700 hover:underline">{row.reference}</Link>
                </td>
                <td>
                  {row.full_name}
                  {row.organization ? <span className="block text-xs text-ink-500">{row.organization}</span> : null}
                </td>
                <td>{row.visitor_count} · {humanize(row.visitor_type)}</td>
                <td className="whitespace-nowrap">{formatDay(row.preferred_date)}</td>
                <td className="whitespace-nowrap">{formatDateTime(row.confirmed_start)}</td>
                <td><StatusBadge status={row.status} /></td>
              </tr>
            ))
          ) : (
            <EmptyRow colSpan={6}>{q || status ? "No visit requests match these filters." : "No visit requests yet."}</EmptyRow>
          )}
        </tbody>
      </Table>
      <AdminPagination page={page} total={count ?? 0} perPage={PER_PAGE} basePath="/admin/visits" query={{ q, status }} />
    </>
  );
}
