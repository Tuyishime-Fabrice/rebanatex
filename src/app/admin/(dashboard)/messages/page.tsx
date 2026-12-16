import type { Metadata } from "next";
import Link from "next/link";
import { FilterBar } from "@/components/admin/filter-bar";
import { AdminPagination, EmptyRow, PageHeader, StatusBadge, Table, ilikeTerm, pageParam, stringParam } from "@/components/admin/ui";
import { formatDateTime, humanize } from "@/lib/admin/format";
import { requireStaff } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Enums } from "@/lib/supabase/types";

export const metadata: Metadata = { title: "Contact messages" };
const PER_PAGE = 25;
const STATUSES: Enums<"message_status">[] = ["new", "read", "replied", "archived"];

export default async function MessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  await requireStaff("operations");
  const params = await searchParams;
  const q = stringParam(params.q);
  const status = stringParam(params.status);
  const page = pageParam(params.page);
  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("contact_messages")
    .select("id, full_name, email, subject, status, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
  if (status && STATUSES.includes(status as Enums<"message_status">)) query = query.eq("status", status as Enums<"message_status">);
  if (q) {
    const term = ilikeTerm(q);
    query = query.or(`full_name.ilike.${term},email.ilike.${term},subject.ilike.${term},message.ilike.${term}`);
  }
  const { data, count, error } = await query;
  return (
    <>
      <PageHeader title="Contact messages" description="General messages sent through the contact form." />
      <FilterBar basePath="/admin/messages" search={{ value: q, placeholder: "Name, email, subject or message" }} selects={[{ name: "status", label: "Status", value: status, options: STATUSES.map((value) => ({ value, label: humanize(value) })) }]} />
      {error ? <p className="mb-4 text-sm text-danger-700" role="alert">The messages could not be loaded: {error.message}</p> : null}
      <Table>
        <thead>
          <tr>
            <th>Subject</th>
            <th>From</th>
            <th>Status</th>
            <th>Received</th>
          </tr>
        </thead>
        <tbody>
          {data?.length ? (
            data.map((row) => (
              <tr key={row.id}>
                <td>
                  <Link href={`/admin/messages/${row.id}`} className={`text-forest-700 hover:underline ${row.status === "new" ? "font-semibold" : ""}`}>
                    {row.subject}
                  </Link>
                </td>
                <td>
                  {row.full_name} <span className="text-xs text-ink-500">{row.email}</span>
                </td>
                <td><StatusBadge status={row.status} /></td>
                <td className="whitespace-nowrap text-ink-600">{formatDateTime(row.created_at)}</td>
              </tr>
            ))
          ) : (
            <EmptyRow colSpan={4}>{q || status ? "No messages match these filters." : "No messages have been received yet."}</EmptyRow>
          )}
        </tbody>
      </Table>
      <AdminPagination page={page} total={count ?? 0} perPage={PER_PAGE} basePath="/admin/messages" query={{ q, status }} />
    </>
  );
}
