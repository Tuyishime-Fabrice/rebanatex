import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { ActionButton } from "@/components/admin/action-button";
import { DeleteNoteButton, FollowUpForm, FollowUpToggle, InquiryStatusForm, NoteForm } from "@/components/admin/operations-forms";
import { DefinitionList, PageHeader, Panel, StatusBadge } from "@/components/admin/ui";
import { deleteInquiry } from "@/lib/actions/admin/operations";
import { formatDateTime, formatDay, humanize } from "@/lib/admin/format";
import { requireStaff } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { whatsappLink } from "@/lib/utils";

export const metadata: Metadata = { title: "Inquiry" };

export default async function InquiryPage({ params }: PageProps<"/admin/inquiries/[id]">) {
  const session = await requireStaff("operations");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createSupabaseServerClient();
  const [{ data: inquiry }, { data: items }, { data: notes }, { data: followUps }, { data: staffRoles }] = await Promise.all([
    supabase.from("inquiries").select("*, products:product_id(slug)").eq("id", id).maybeSingle(),
    supabase.from("inquiry_items").select("*, products:product_id(slug)").eq("inquiry_id", id).order("created_at"),
    supabase.from("inquiry_notes").select("id, body, created_at, author_id, profiles:author_id(full_name, email)").eq("inquiry_id", id).order("created_at", { ascending: false }),
    supabase.from("inquiry_follow_ups").select("id, action, due_on, completed_at").eq("inquiry_id", id).order("due_on"),
    supabase.from("user_roles").select("user_id, role, profiles:user_id(full_name, email, is_active)").in("role", ["super_admin", "admin"]),
  ]);
  if (!inquiry) notFound();

  const staff = [
    ...new Map(
      (staffRoles ?? [])
        .filter((row) => (row.profiles as { is_active: boolean } | null)?.is_active)
        .map((row) => {
          const profile = row.profiles as { full_name: string | null; email: string };
          return [row.user_id, { id: row.user_id, name: profile.full_name ?? profile.email }] as const;
        }),
    ).values(),
  ];
  const productSlug = (inquiry.products as { slug: string } | null)?.slug;

  return (
    <>
      <PageHeader
        back={{ href: "/admin/inquiries", label: "All inquiries" }}
        title={`${inquiry.reference} · ${humanize(inquiry.type)}`}
        description={<>Received {formatDateTime(inquiry.created_at)} <StatusBadge status={inquiry.status} /></>}
        actions={
          <ActionButton
            action={deleteInquiry.bind(null, inquiry.id)}
            variant="danger"
            redirectTo="/admin/inquiries"
            successMessage="Inquiry deleted"
            confirm={{ title: "Delete this inquiry?", body: `${inquiry.reference} and its items, notes and follow-ups will be permanently deleted.`, confirmLabel: "Delete inquiry", danger: true }}
          >
            Delete
          </ActionButton>
        }
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Panel title="Customer">
            <DefinitionList
              items={[
                { label: "Name", value: inquiry.full_name },
                { label: "Company", value: inquiry.company_name },
                { label: "Job title", value: inquiry.job_title },
                { label: "Location", value: [inquiry.city, inquiry.country].filter(Boolean).join(", ") || null },
                { label: "Email", value: <a href={`mailto:${inquiry.email}?subject=${encodeURIComponent(`Your inquiry ${inquiry.reference}`)}`} className="text-forest-700 underline">{inquiry.email}</a> },
                { label: "Phone", value: inquiry.phone },
                { label: "Preferred contact", value: humanize(inquiry.preferred_contact) },
                { label: "Language", value: inquiry.locale?.toUpperCase() },
              ]}
            />
            <div className="mt-5 flex flex-wrap gap-2 text-sm">
              <a href={`mailto:${inquiry.email}?subject=${encodeURIComponent(`Your inquiry ${inquiry.reference}`)}`} className="inline-flex items-center gap-1.5 rounded-sm border border-ink-300 px-3 py-1.5 font-semibold hover:border-ink-900">
                <Mail className="size-4" aria-hidden="true" /> Email
              </a>
              {inquiry.phone ? (
                <>
                  <a href={`tel:${inquiry.phone.replace(/\s+/g, "")}`} className="inline-flex items-center gap-1.5 rounded-sm border border-ink-300 px-3 py-1.5 font-semibold hover:border-ink-900">
                    <Phone className="size-4" aria-hidden="true" /> Call
                  </a>
                  <a href={whatsappLink(inquiry.phone)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-sm border border-ink-300 px-3 py-1.5 font-semibold hover:border-ink-900">
                    <MessageCircle className="size-4" aria-hidden="true" /> WhatsApp
                  </a>
                </>
              ) : null}
            </div>
          </Panel>
          <Panel title="Request">
            <DefinitionList
              items={[
                { label: "Estimated quantity", value: inquiry.quantity_estimate },
                { label: "Budget", value: inquiry.budget_range },
                { label: "Timeline", value: inquiry.timeline },
                { label: "Submitted from", value: inquiry.source_path },
                ...(productSlug ? [{ label: "Product", value: <Link href={`/products/${productSlug}`} target="_blank" className="text-forest-700 underline">{productSlug}</Link> }] : []),
              ]}
            />
            <p className="mt-5 text-xs font-semibold tracking-wide text-ink-500 uppercase">Message</p>
            <p className="mt-1 whitespace-pre-wrap">{inquiry.message}</p>
            {items?.length ? (
              <>
                <p className="mt-6 text-xs font-semibold tracking-wide text-ink-500 uppercase">Quotation items</p>
                <table className="mt-2 w-full text-sm">
                  <thead className="text-left text-xs text-ink-500">
                    <tr>
                      <th className="py-1.5">Product</th>
                      <th className="py-1.5">Quantity</th>
                      <th className="py-1.5">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.id} className="border-t border-ink-900/8">
                        <td className="py-2 font-semibold">{item.product_name_snapshot}</td>
                        <td className="py-2">{item.quantity ?? "—"} {item.unit ?? ""}</td>
                        <td className="py-2 text-ink-600">{item.notes ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            ) : null}
          </Panel>
          <Panel title="Internal notes">
            <NoteForm inquiryId={inquiry.id} />
            <ul className="mt-6 space-y-4">
              {(notes ?? []).map((note) => {
                const author = note.profiles as { full_name: string | null; email: string } | null;
                return (
                  <li key={note.id} className="border-l-2 border-fibre-400 pl-4">
                    <p className="whitespace-pre-wrap">{note.body}</p>
                    <p className="mt-1 flex items-center gap-3 text-xs text-ink-500">
                      {author?.full_name ?? author?.email ?? "Former staff member"} · {formatDateTime(note.created_at)}
                      {note.author_id === session.userId ? <DeleteNoteButton noteId={note.id} /> : null}
                    </p>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel title="Status & assignment">
            <InquiryStatusForm id={inquiry.id} status={inquiry.status} assignedTo={inquiry.assigned_to} staff={staff} />
            <p className="mt-4 text-xs text-ink-500">
              Last contacted: {formatDateTime(inquiry.last_contacted_at)}
              {inquiry.closed_at ? ` · Closed: ${formatDateTime(inquiry.closed_at)}` : ""}
            </p>
          </Panel>
          <Panel title="Follow-ups">
            <ul className="mb-5 space-y-3">
              {(followUps ?? []).map((item) => (
                <li key={item.id} className="flex items-start gap-3">
                  <FollowUpToggle id={item.id} done={Boolean(item.completed_at)} />
                  <div className={item.completed_at ? "text-ink-500 line-through" : ""}>
                    <p className="text-sm">{item.action}</p>
                    <p className="text-xs text-ink-500">Due {formatDay(item.due_on)}</p>
                  </div>
                </li>
              ))}
              {!followUps?.length ? <li className="text-sm text-ink-500">No follow-ups scheduled.</li> : null}
            </ul>
            <FollowUpForm inquiryId={inquiry.id} />
          </Panel>
        </div>
      </div>
    </>
  );
}
