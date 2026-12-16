import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, Panel, StatusBadge } from "@/components/admin/ui";
import { formatDateTime, humanize } from "@/lib/admin/format";
import { can } from "@/lib/auth/permissions";
import { requireStaff } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Overview" };

type Summary = Partial<Record<string, number>>;

function Stat({ label, value, href, highlight }: { label: string; value: number | undefined; href: string; highlight?: boolean }) {
  return (
    <Link href={href} className="group block border border-ink-900/10 bg-fibre-50 p-5 transition-colors hover:border-ink-900/40">
      <p className="text-sm text-ink-600">{label}</p>
      <p className={`mt-2 font-display text-4xl ${highlight && value ? "text-forest-700" : ""}`}>{value ?? 0}</p>
    </Link>
  );
}

export default async function OverviewPage() {
  const session = await requireStaff();
  const supabase = await createSupabaseServerClient();
  const ops = can(session.roles, "operations");
  const [{ data: summaryData, error }, recent, activity] = await Promise.all([
    supabase.rpc("dashboard_summary"),
    ops
      ? supabase.from("inquiries").select("id, reference, type, status, full_name, company_name, created_at").order("created_at", { ascending: false }).limit(6)
      : Promise.resolve({ data: null }),
    supabase.from("activity_log").select("id, action, entity_type, summary, created_at, profiles:actor_id(full_name, email)").order("created_at", { ascending: false }).limit(10),
  ]);
  if (error) console.error("[dashboard_summary]", error.message);
  const s = (summaryData ?? {}) as Summary;

  return (
    <>
      <PageHeader title={`Welcome${session.fullName ? `, ${session.fullName.split(" ")[0]}` : ""}`} description="Live counts from the website database. Figures update as requests arrive and content changes." />

      {ops ? (
        <section aria-labelledby="ops-heading" className="mb-10">
          <h2 id="ops-heading" className="mb-3 font-sans text-sm font-semibold tracking-wide text-ink-600 uppercase">Requests needing attention</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Stat label="New inquiries" value={s.inquiries_new} href="/admin/inquiries?status=new" highlight />
            <Stat label="Open inquiries" value={s.inquiries_open} href="/admin/inquiries?status=open" />
            <Stat label="Follow-ups due" value={s.follow_ups_due} href="/admin/inquiries?followups=due" highlight />
            <Stat label="New messages" value={s.messages_new} href="/admin/messages?status=new" highlight />
            <Stat label="Visit requests pending" value={s.tours_pending} href="/admin/visits?status=pending" highlight />
          </div>
          <p className="mt-3 text-sm text-ink-600">{s.inquiries_last_30_days ?? 0} inquiries received in the last 30 days.</p>
        </section>
      ) : null}

      {can(session.roles, "content") ? (
        <section aria-labelledby="content-heading" className="mb-10">
          <h2 id="content-heading" className="mb-3 font-sans text-sm font-semibold tracking-wide text-ink-600 uppercase">Website content</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Published products" value={s.products_published} href="/admin/content/products?status=published" />
            <Stat label="Draft products" value={s.products_draft} href="/admin/content/products?status=draft" />
            <Stat label="Gallery images" value={s.gallery_items} href="/admin/content/gallery" />
            <Stat label="Published news posts" value={s.posts_published} href="/admin/content/posts" />
          </div>
        </section>
      ) : null}

      {can(session.roles, "recruitment") ? (
        <section aria-labelledby="hr-heading" className="mb-10">
          <h2 id="hr-heading" className="mb-3 font-sans text-sm font-semibold tracking-wide text-ink-600 uppercase">Recruitment</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Open positions" value={s.jobs_open} href="/admin/content/jobs" />
            <Stat label="New applications" value={s.applications_new} href="/admin/applications?status=received" highlight />
          </div>
        </section>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        {recent.data ? (
          <Panel title="Latest inquiries" actions={<Link href="/admin/inquiries" className="text-sm font-semibold text-forest-700">View all</Link>}>
            {recent.data.length ? (
              <ul className="divide-y divide-ink-900/8">
                {recent.data.map((row) => (
                  <li key={row.id} className="flex items-center justify-between gap-4 py-2.5">
                    <Link href={`/admin/inquiries/${row.id}`} className="min-w-0 hover:underline">
                      <span className="block truncate font-semibold">{row.full_name}{row.company_name ? ` · ${row.company_name}` : ""}</span>
                      <span className="text-xs text-ink-500">{row.reference} · {humanize(row.type)} · {formatDateTime(row.created_at)}</span>
                    </Link>
                    <StatusBadge status={row.status} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-ink-500">No inquiries yet.</p>
            )}
          </Panel>
        ) : null}
        <Panel title="Recent activity" actions={<Link href="/admin/activity" className="text-sm font-semibold text-forest-700">View log</Link>}>
          {activity.data?.length ? (
            <ul className="divide-y divide-ink-900/8 text-sm">
              {activity.data.map((row) => (
                <li key={row.id} className="py-2.5">
                  <p>{row.summary}</p>
                  <p className="text-xs text-ink-500">
                    {(row.profiles as { full_name: string | null; email: string } | null)?.full_name ?? (row.profiles as { email: string } | null)?.email ?? "System"} · {formatDateTime(row.created_at)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-500">No recorded activity yet.</p>
          )}
        </Panel>
      </div>
    </>
  );
}
