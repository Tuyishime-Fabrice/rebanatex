import type { Metadata } from "next";
import { FilterBar } from "@/components/admin/filter-bar";
import { AdminPagination, EmptyRow, PageHeader, Table, pageParam, stringParam } from "@/components/admin/ui";
import { formatDateTime, humanize } from "@/lib/admin/format";
import { COLLECTIONS } from "@/lib/admin/collections";
import { can } from "@/lib/auth/permissions";
import { requireStaff } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Activity log" };
const PER_PAGE = 50;
const AREAS = [
  { value: "inquiry", label: "Inquiries" },
  { value: "contact_message", label: "Contact messages" },
  { value: "tour_request", label: "Factory visits" },
  { value: "job_application", label: "Applications" },
  ...COLLECTIONS.map((collection) => ({ value: collection.key, label: collection.label })),
  { value: "media", label: "Media" },
  { value: "site_settings", label: "Site settings" },
  { value: "profile", label: "Staff accounts" },
];
const areaLabel = (value: string) => AREAS.find((area) => area.value === value)?.label ?? humanize(value);

export default async function ActivityPage({ searchParams }: PageProps<"/admin/activity">) {
  const session = await requireStaff();
  const params = await searchParams;
  const entity = stringParam(params.entity);
  const page = pageParam(params.page);
  const supabase = await createSupabaseServerClient();
  // Row-level security limits non-administrators to their own entries.
  let query = supabase
    .from("activity_log")
    .select("id, action, entity_type, summary, created_at, profiles:actor_id(full_name, email)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
  if (entity) query = query.eq("entity_type", entity);
  const { data, count, error } = await query;
  const seesAll = can(session.roles, "operations");
  return (
    <>
      <PageHeader title="Activity log" description={seesAll ? "Changes made in the dashboard by all staff." : "Changes you have made in the dashboard."} />
      <FilterBar basePath="/admin/activity" selects={[{ name: "entity", label: "Area", value: entity, options: AREAS }]} />
      {error ? <p role="alert" className="mb-4 text-sm text-danger-700">The log could not be loaded: {error.message}</p> : null}
      <Table>
        <thead>
          <tr>
            <th>When</th>
            <th>Who</th>
            <th>What</th>
            <th>Area</th>
          </tr>
        </thead>
        <tbody>
          {data?.length ? (
            data.map((row) => (
              <tr key={row.id}>
                <td className="whitespace-nowrap text-ink-600">{formatDateTime(row.created_at)}</td>
                <td>{row.profiles?.full_name ?? row.profiles?.email ?? "Removed account"}</td>
                <td>{row.summary}</td>
                <td className="text-ink-600">{areaLabel(row.entity_type)}</td>
              </tr>
            ))
          ) : (
            <EmptyRow colSpan={4}>No activity recorded{entity ? " in this area" : ""} yet.</EmptyRow>
          )}
        </tbody>
      </Table>
      <AdminPagination page={page} total={count ?? 0} perPage={PER_PAGE} basePath="/admin/activity" query={{ entity }} />
    </>
  );
}
