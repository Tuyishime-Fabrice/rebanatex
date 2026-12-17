"use server";

import { z } from "zod";
import { authorize, logActivity } from "@/lib/admin/guard";
import { describeDbError, type ActionResult } from "@/lib/admin/result";

export async function setSubscriberStatus(input: unknown): Promise<ActionResult> {
  const parsed = z.object({ id: z.guid(), subscribed: z.boolean() }).safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid request." };
  const auth = await authorize("operations");
  if (!auth.ok) return auth;
  const { error } = await auth.supabase
    .from("newsletter_subscribers")
    .update({ unsubscribed_at: parsed.data.subscribed ? null : new Date().toISOString() })
    .eq("id", parsed.data.id);
  if (error) return { ok: false, error: describeDbError(error) };
  await logActivity(auth.supabase, auth.session, {
    action: parsed.data.subscribed ? "newsletter.resubscribe" : "newsletter.unsubscribe",
    entityType: "newsletter_subscriber",
    entityId: parsed.data.id,
    summary: parsed.data.subscribed ? "Re-subscribed a newsletter address" : "Unsubscribed a newsletter address",
  });
  return { ok: true };
}

/** Permanently removes an address (e.g. on an erasure request). */
export async function deleteSubscriber(id: string): Promise<ActionResult> {
  if (!z.guid().safeParse(id).success) return { ok: false, error: "Invalid request." };
  const auth = await authorize("operations");
  if (!auth.ok) return auth;
  const { error, count } = await auth.supabase.from("newsletter_subscribers").delete({ count: "exact" }).eq("id", id);
  if (error) return { ok: false, error: describeDbError(error) };
  if (!count) return { ok: false, error: "The address could not be deleted." };
  await logActivity(auth.supabase, auth.session, { action: "newsletter.delete", entityType: "newsletter_subscriber", entityId: id, summary: "Deleted a newsletter address" });
  return { ok: true };
}
