"use server";

import { after } from "next/server";
import { z } from "zod";
import { escapeHtml, sendEmail } from "@/lib/services/email";
import { authorize, logActivity } from "@/lib/admin/guard";
import { describeDbError, type ActionResult } from "@/lib/admin/result";
import type { Enums } from "@/lib/supabase/types";

const id = z.guid();
const INQUIRY_STATUSES = ["new", "contacted", "in_progress", "quoted", "completed", "closed"] as const satisfies readonly Enums<"inquiry_status">[];
const MESSAGE_STATUSES = ["new", "read", "replied", "archived"] as const satisfies readonly Enums<"message_status">[];
const TOUR_STATUSES = ["pending", "approved", "rescheduled", "declined", "completed", "cancelled"] as const satisfies readonly Enums<"tour_status">[];

// ---------------------------------------------------------------------------
// Inquiries
// ---------------------------------------------------------------------------
export async function updateInquiry(input: unknown): Promise<ActionResult> {
  const parsed = z
    .object({ id, status: z.enum(INQUIRY_STATUSES), assignedTo: z.guid().nullable().optional(), markContacted: z.boolean().optional() })
    .safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid request." };
  const auth = await authorize("operations");
  if (!auth.ok) return auth;
  const { supabase, session } = auth;
  const patch: { status: Enums<"inquiry_status">; assigned_to?: string | null; last_contacted_at?: string } = { status: parsed.data.status };
  if (parsed.data.assignedTo !== undefined) patch.assigned_to = parsed.data.assignedTo;
  if (parsed.data.markContacted) patch.last_contacted_at = new Date().toISOString();
  const { data, error } = await supabase.from("inquiries").update(patch).eq("id", parsed.data.id).select("reference").single();
  if (error) return { ok: false, error: describeDbError(error) };
  await logActivity(supabase, session, { action: "inquiry.update", entityType: "inquiry", entityId: parsed.data.id, summary: `Updated inquiry ${data.reference} (status: ${parsed.data.status})` });
  return { ok: true };
}

export async function addInquiryNote(input: unknown): Promise<ActionResult> {
  const parsed = z.object({ inquiryId: id, body: z.string().trim().min(1, "Write a note.").max(4000) }).safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid note." };
  const auth = await authorize("operations");
  if (!auth.ok) return auth;
  const { error } = await auth.supabase.from("inquiry_notes").insert({ inquiry_id: parsed.data.inquiryId, body: parsed.data.body, author_id: auth.session.userId });
  if (error) return { ok: false, error: describeDbError(error) };
  return { ok: true };
}

export async function deleteInquiryNote(noteId: string): Promise<ActionResult> {
  if (!id.safeParse(noteId).success) return { ok: false, error: "Invalid request." };
  const auth = await authorize("operations");
  if (!auth.ok) return auth;
  const { error, count } = await auth.supabase.from("inquiry_notes").delete({ count: "exact" }).eq("id", noteId);
  if (error) return { ok: false, error: describeDbError(error) };
  if (!count) return { ok: false, error: "Only the author can delete a note." };
  return { ok: true };
}

export async function addFollowUp(input: unknown): Promise<ActionResult> {
  const parsed = z
    .object({ inquiryId: id, action: z.string().trim().min(2, "Describe the follow-up.").max(300), dueOn: z.iso.date({ error: "Choose a due date." }) })
    .safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid follow-up." };
  const auth = await authorize("operations");
  if (!auth.ok) return auth;
  const { error } = await auth.supabase
    .from("inquiry_follow_ups")
    .insert({ inquiry_id: parsed.data.inquiryId, action: parsed.data.action, due_on: parsed.data.dueOn, created_by: auth.session.userId });
  if (error) return { ok: false, error: describeDbError(error) };
  return { ok: true };
}

export async function toggleFollowUp(followUpId: string, done: boolean): Promise<ActionResult> {
  if (!id.safeParse(followUpId).success) return { ok: false, error: "Invalid request." };
  const auth = await authorize("operations");
  if (!auth.ok) return auth;
  const { error } = await auth.supabase.from("inquiry_follow_ups").update({ completed_at: done ? new Date().toISOString() : null }).eq("id", followUpId);
  if (error) return { ok: false, error: describeDbError(error) };
  return { ok: true };
}

export async function deleteInquiry(inquiryId: string): Promise<ActionResult> {
  if (!id.safeParse(inquiryId).success) return { ok: false, error: "Invalid request." };
  const auth = await authorize("operations");
  if (!auth.ok) return auth;
  const { data, error } = await auth.supabase.from("inquiries").delete().eq("id", inquiryId).select("reference").maybeSingle();
  if (error) return { ok: false, error: describeDbError(error) };
  if (!data) return { ok: false, error: "The inquiry could not be deleted (it may already be gone, or your role cannot delete it)." };
  await logActivity(auth.supabase, auth.session, { action: "inquiry.delete", entityType: "inquiry", entityId: inquiryId, summary: `Deleted inquiry ${data.reference}` });
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Contact messages
// ---------------------------------------------------------------------------
export async function updateMessage(input: unknown): Promise<ActionResult> {
  const parsed = z.object({ id, status: z.enum(MESSAGE_STATUSES), internalNotes: z.string().max(4000).optional() }).safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid request." };
  const auth = await authorize("operations");
  if (!auth.ok) return auth;
  const patch: { status: Enums<"message_status">; internal_notes?: string | null; handled_by: string; replied_at?: string } = {
    status: parsed.data.status,
    handled_by: auth.session.userId,
  };
  if (parsed.data.internalNotes !== undefined) patch.internal_notes = parsed.data.internalNotes.trim() || null;
  if (parsed.data.status === "replied") patch.replied_at = new Date().toISOString();
  const { error } = await auth.supabase.from("contact_messages").update(patch).eq("id", parsed.data.id);
  if (error) return { ok: false, error: describeDbError(error) };
  await logActivity(auth.supabase, auth.session, { action: "message.update", entityType: "contact_message", entityId: parsed.data.id, summary: `Marked a contact message as ${parsed.data.status}` });
  return { ok: true };
}

export async function deleteMessage(messageId: string): Promise<ActionResult> {
  if (!id.safeParse(messageId).success) return { ok: false, error: "Invalid request." };
  const auth = await authorize("operations");
  if (!auth.ok) return auth;
  const { error, count } = await auth.supabase.from("contact_messages").delete({ count: "exact" }).eq("id", messageId);
  if (error) return { ok: false, error: describeDbError(error) };
  if (!count) return { ok: false, error: "The message could not be deleted." };
  await logActivity(auth.supabase, auth.session, { action: "message.delete", entityType: "contact_message", entityId: messageId, summary: "Deleted a contact message" });
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Factory visits
// ---------------------------------------------------------------------------
export async function updateVisit(input: unknown): Promise<ActionResult> {
  const parsed = z
    .object({
      id,
      status: z.enum(TOUR_STATUSES),
      confirmedStart: z.string().max(40).optional(),
      adminNotes: z.string().max(4000).optional(),
      notifyVisitor: z.boolean().optional(),
    })
    .safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid request." };
  const { status } = parsed.data;
  let confirmedStart: string | null = null;
  if (status === "approved" || status === "rescheduled") {
    // <input type="datetime-local"> gives local Kigali time (UTC+2, no DST).
    const raw = parsed.data.confirmedStart;
    if (!raw || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(raw)) return { ok: false, error: "Set the confirmed date and time before approving or rescheduling.", fieldErrors: { confirmedStart: "Required" } };
    confirmedStart = new Date(`${raw}:00+02:00`).toISOString();
  }
  const auth = await authorize("operations");
  if (!auth.ok) return auth;
  const patch: { status: Enums<"tour_status">; handled_by: string; admin_notes?: string | null; confirmed_start?: string | null } = { status, handled_by: auth.session.userId };
  if (parsed.data.adminNotes !== undefined) patch.admin_notes = parsed.data.adminNotes.trim() || null;
  if (confirmedStart || status === "declined" || status === "cancelled") patch.confirmed_start = confirmedStart;
  const { data, error } = await auth.supabase
    .from("tour_requests")
    .update(patch)
    .eq("id", parsed.data.id)
    .select("reference, full_name, email, status")
    .single();
  if (error) return { ok: false, error: describeDbError(error) };
  await logActivity(auth.supabase, auth.session, { action: "visit.update", entityType: "tour_request", entityId: parsed.data.id, summary: `Visit ${data.reference} set to ${status}` });
  if (parsed.data.notifyVisitor && (status === "approved" || status === "rescheduled" || status === "declined")) {
    const when = confirmedStart
      ? new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeStyle: "short", timeZone: "Africa/Kigali" }).format(new Date(confirmedStart))
      : null;
    const lines =
      status === "declined"
        ? [`Unfortunately we are not able to host your visit (${data.reference}) on the requested dates.`, "Please contact us if you would like to arrange another date."]
        : [`Your visit to RE-BANATEX (${data.reference}) is confirmed for ${when} (Kigali time).`, "Please reply to this email if you need to change anything."];
    after(() =>
      sendEmail({
        to: [data.email],
        subject: status === "declined" ? `RE-BANATEX visit request ${data.reference}` : `Your RE-BANATEX visit is confirmed (${data.reference})`,
        text: [`Dear ${data.full_name},`, "", ...lines].join("\n"),
        html: `<p>Dear ${escapeHtml(data.full_name)},</p>${lines.map((line) => `<p>${escapeHtml(line)}</p>`).join("")}`,
      }).then(() => undefined),
    );
  }
  return { ok: true };
}

export async function deleteVisit(visitId: string): Promise<ActionResult> {
  if (!id.safeParse(visitId).success) return { ok: false, error: "Invalid request." };
  const auth = await authorize("operations");
  if (!auth.ok) return auth;
  const { data, error } = await auth.supabase.from("tour_requests").delete().eq("id", visitId).select("reference").maybeSingle();
  if (error) return { ok: false, error: describeDbError(error) };
  if (!data) return { ok: false, error: "The visit request could not be deleted." };
  await logActivity(auth.supabase, auth.session, { action: "visit.delete", entityType: "tour_request", entityId: visitId, summary: `Deleted visit request ${data.reference}` });
  return { ok: true };
}
