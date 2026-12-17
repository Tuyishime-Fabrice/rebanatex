import type { Metadata } from "next";
import { Download } from "lucide-react";
import { ActionButton } from "@/components/admin/action-button";
import { FilterBar } from "@/components/admin/filter-bar";
import { AdminPagination, EmptyRow, PageHeader, StatusBadge, Table, ilikeTerm, pageParam, stringParam } from "@/components/admin/ui";
import { deleteSubscriber, setSubscriberStatus } from "@/lib/actions/admin/newsletter";
import { formatDateTime } from "@/lib/admin/format";
import { requireStaff } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Newsletter" };
const PER_PAGE = 50;

export default async function SubscribersPage({ searchParams }: PageProps<"/admin/subscribers">) {
  await requireStaff("operations");
  const params = await searchParams;
  const q = stringParam(params.q);
  const status = stringParam(params.status);
  const page = pageParam(params.page);
  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("newsletter_subscribers")
    .select("id, email, locale, source_path, unsubscribed_at, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
  if (status === "subscribed") query = query.is("unsubscribed_at", null);
  if (status === "unsubscribed") query = query.not("unsubscribed_at", "is", null);
  if (q) query = query.ilike("email", ilikeTerm(q));
  const { data, count, error } = await query;

  return (
    <>
      <PageHeader
        title="Newsletter"
        description="Addresses collected by the “Join our sustainable journey” form in the footer. Sending newsletters is done in your email tool: export the subscribed addresses as CSV."
        actions={
          <a href="/admin/subscribers/export" download className="inline-flex h-9 items-center gap-2 rounded-full border border-forest-900 px-4 text-sm font-semibold text-forest-900 hover:bg-forest-900 hover:text-cream">
            <Download className="size-4" aria-hidden="true" /> Export subscribed (CSV)
          </a>
        }
      />
      <FilterBar
        basePath="/admin/subscribers"
        search={{ value: q, placeholder: "Email address" }}
        selects={[{ name: "status", label: "Status", value: status, options: [{ value: "subscribed", label: "Subscribed" }, { value: "unsubscribed", label: "Unsubscribed" }] }]}
      />
      {error ? <p role="alert" className="mb-4 text-sm text-danger-700">The list could not be loaded: {error.message}</p> : null}
      <Table>
        <thead>
          <tr>
            <th>Email</th>
            <th>Status</th>
            <th>Language</th>
            <th>Signed up</th>
            <th><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {data?.length ? (
            data.map((row) => (
              <tr key={row.id}>
                <td>
                  {row.email}
                  {row.source_path ? <span className="block text-xs text-ink-500">from {row.source_path}</span> : null}
                </td>
                <td><StatusBadge status={row.unsubscribed_at ? "unsubscribed" : "subscribed"} /></td>
                <td>{row.locale?.toUpperCase() ?? "—"}</td>
                <td className="whitespace-nowrap text-ink-600">{formatDateTime(row.created_at)}</td>
                <td className="text-right whitespace-nowrap">
                  <ActionButton action={setSubscriberStatus.bind(null, { id: row.id, subscribed: Boolean(row.unsubscribed_at) })} variant="ghost" successMessage="Updated">
                    {row.unsubscribed_at ? "Re-subscribe" : "Unsubscribe"}
                  </ActionButton>
                  <ActionButton
                    action={deleteSubscriber.bind(null, row.id)}
                    variant="ghost"
                    className="text-danger-700"
                    successMessage="Address deleted"
                    confirm={{ title: "Delete this address?", body: `${row.email} will be permanently removed from the list.`, confirmLabel: "Delete", danger: true }}
                  >
                    Delete
                  </ActionButton>
                </td>
              </tr>
            ))
          ) : (
            <EmptyRow colSpan={5}>{q || status ? "No addresses match these filters." : "No one has subscribed yet."}</EmptyRow>
          )}
        </tbody>
      </Table>
      <AdminPagination page={page} total={count ?? 0} perPage={PER_PAGE} basePath="/admin/subscribers" query={{ q, status }} />
    </>
  );
}
