import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/admin/action-button";
import { VisitForm } from "@/components/admin/operations-forms";
import { DefinitionList, PageHeader, Panel, StatusBadge } from "@/components/admin/ui";
import { deleteVisit } from "@/lib/actions/admin/operations";
import { formatDateTime, formatDay, humanize } from "@/lib/admin/format";
import { requireStaff } from "@/lib/auth/session";
import { isEmailConfigured } from "@/lib/services/email";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Visit request" };

/** ISO timestamp → value for <input type="datetime-local"> in Kigali time (UTC+2). */
function toKigaliLocal(value: string | null): string | null {
  if (!value) return null;
  return new Date(new Date(value).getTime() + 2 * 3600_000).toISOString().slice(0, 16);
}

export default async function VisitPage({ params }: PageProps<"/admin/visits/[id]">) {
  await requireStaff("operations");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createSupabaseServerClient();
  const { data: visit } = await supabase.from("tour_requests").select("*").eq("id", id).maybeSingle();
  if (!visit) notFound();
  return (
    <>
      <PageHeader
        back={{ href: "/admin/visits", label: "All visits" }}
        title={`${visit.reference} · ${visit.full_name}`}
        description={<>Requested {formatDateTime(visit.created_at)} <StatusBadge status={visit.status} /></>}
        actions={
          <ActionButton
            action={deleteVisit.bind(null, visit.id)}
            variant="danger"
            redirectTo="/admin/visits"
            successMessage="Visit request deleted"
            confirm={{ title: "Delete this visit request?", body: "It will be permanently deleted.", confirmLabel: "Delete", danger: true }}
          >
            Delete
          </ActionButton>
        }
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Request" className="lg:col-span-2">
          <DefinitionList
            items={[
              { label: "Visitor", value: visit.full_name },
              { label: "Organisation", value: visit.organization },
              { label: "Visitor type", value: humanize(visit.visitor_type) },
              { label: "Number of visitors", value: visit.visitor_count },
              { label: "Email", value: <a href={`mailto:${visit.email}`} className="text-forest-700 underline">{visit.email}</a> },
              { label: "Phone", value: visit.phone },
              { label: "Preferred date", value: formatDay(visit.preferred_date) },
              { label: "Alternative date", value: formatDay(visit.alternative_date) },
              { label: "Preferred time", value: visit.preferred_time ? humanize(visit.preferred_time) : null },
              { label: "Confirmed start", value: formatDateTime(visit.confirmed_start) },
            ]}
          />
          <p className="mt-6 text-xs font-semibold tracking-wide text-ink-500 uppercase">Purpose</p>
          <p className="mt-1 whitespace-pre-wrap">{visit.purpose}</p>
          {visit.special_requirements ? (
            <>
              <p className="mt-5 text-xs font-semibold tracking-wide text-ink-500 uppercase">Special requirements</p>
              <p className="mt-1 whitespace-pre-wrap">{visit.special_requirements}</p>
            </>
          ) : null}
        </Panel>
        <Panel title="Decision">
          <VisitForm id={visit.id} status={visit.status} confirmedStart={toKigaliLocal(visit.confirmed_start)} notes={visit.admin_notes} canEmail={isEmailConfigured()} />
        </Panel>
      </div>
    </>
  );
}
