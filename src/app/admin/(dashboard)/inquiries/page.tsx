import type { Metadata } from "next";
import Link from "next/link";
import { FilterBar } from "@/components/admin/filter-bar";
import { AdminPagination, EmptyRow, PageHeader, StatusBadge, Table, ilikeTerm, pageParam, stringParam } from "@/components/admin/ui";
import { formatDateTime, humanize } from "@/lib/admin/format";
import { requireStaff } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Enums } from "@/lib/supabase/types";

export const metadata: Metadata = { title: "Inquiries" };

const PER_PAGE = 25;
const STATUSES: Enums<"inquiry_status">[] = ["new", "contacted", "in_progress", "quoted", "completed", "closed"];
const TYPES: Enums<"inquiry_type">[] = ["product", "quotation", "wholesale", "bulk_order", "custom_product", "fabric_supply", "partnership", "general"];

export default async function InquiriesPage({ searchParams }: PageProps<"/admin/inquiries">) {
  await requireStaff("operations");
  const params = await searchParams;
  const q = stringParam(params.q);
  const statusParam = stringParam(params.status);
  const type = stringParam(params.type);
  const followups = stringParam(params.followups);
  const page = pageParam(params.page);
  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("inquiries")
    .select("id, reference, type, status, full_name, company_name, email, country, created_at, inquiry_follow_ups(due_on, completed_at)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
  if (statusParam === "open") query = query.in("status", ["contacted", "in_progress", "quoted"]);
  else if (statusParam && STATUSES.includes(statusParam as Enums<"inquiry_status">)) query = query.eq("status", statusParam as Enums<"inquiry_status">);
  if (type && TYPES.includes(type as Enums<"inquiry_type">)) query = query.eq("type", type as Enums<"inquiry_type">);
  if (q) {
    const term = ilikeTerm(q);
    query = query.or(`reference.ilike.${term},full_name.ilike.${term},company_name.ilike.${term},email.ilike.${term},message.ilike.${term}`);
  }
  if (followups === "due") {
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Kigali" }).format(new Date());
    const { data: due } = await supabase.from("inquiry_follow_ups").select("inquiry_id").is("completed_at", null).lte("due_on", today);
    query = query.in("id", [...new Set((due ?? []).map((row) => row.inquiry_id))].concat("00000000-0000-0000-0000-000000000000"));
  }
  const { data, count, error } = await query;
  if (error) console.error("[admin inquiries]", error.message);

  return (
    <>
      <PageHeader title="Inquiries & quotations" description="Product questions, quotation requests and business inquiries submitted on the website." />
      <FilterBar
        basePath="/admin/inquiries"
        search={{ value: q, placeholder: "Reference, name, company, email or message" }}
        selects={[
          { name: "status", label: "Status", value: statusParam, options: [{ value: "open", label: "Open (contacted / in progress / quoted)" }, ...STATUSES.map((value) => ({ value, label: humanize(value) }))] },
          { name: "type", label: "Type", value: type, options: TYPES.map((value) => ({ value, label: humanize(value) })) },
          { name: "followups", label: "Follow-ups", value: followups, options: [{ value: "due", label: "Due or overdue" }], allLabel: "Any" },
        ]}
      />
      {error ? <p className="mb-4 text-sm text-danger-700" role="alert">The inquiries could not be loaded: {error.message}</p> : null}
      <Table>
        <thead>
          <tr>
            <th>Reference</th>
            <th>From</th>
            <th>Type</th>
            <th>Status</th>
            <th>Received</th>
          </tr>
        </thead>
        <tbody>
          {data?.length ? (
            data.map((row) => {
              const pendingFollowUps = row.inquiry_follow_ups.filter((item) => !item.completed_at).length;
              return (
                <tr key={row.id}>
                  <td className="font-mono text-xs">
                    <Link href={`/admin/inquiries/${row.id}`} className="font-semibold text-forest-700 hover:underline">
                      {row.reference}
                    </Link>
                  </td>
                  <td>
                    <span className="block font-semibold">{row.full_name}</span>
                    <span className="text-xs text-ink-500">{[row.company_name, row.email, row.country].filter(Boolean).join(" · ")}</span>
                  </td>
                  <td>{humanize(row.type)}</td>
                  <td>
                    <StatusBadge status={row.status} />
                    {pendingFollowUps ? <span className="ml-2 text-xs text-ink-500">{pendingFollowUps} follow-up{pendingFollowUps > 1 ? "s" : ""}</span> : null}
                  </td>
                  <td className="whitespace-nowrap text-ink-600">{formatDateTime(row.created_at)}</td>
                </tr>
              );
            })
          ) : (
            <EmptyRow colSpan={5}>{q || statusParam || type || followups ? "No inquiries match these filters." : "No inquiries have been received yet."}</EmptyRow>
          )}
        </tbody>
      </Table>
      <AdminPagination page={page} total={count ?? 0} perPage={PER_PAGE} basePath="/admin/inquiries" query={{ q, status: statusParam, type, followups }} />
    </>
  );
}
