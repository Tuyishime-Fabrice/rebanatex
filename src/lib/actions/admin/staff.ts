"use server";

import { z } from "zod";
import { authorize, logActivity } from "@/lib/admin/guard";
import { describeDbError, type ActionResult } from "@/lib/admin/result";
import { getServiceClient, isServiceClientConfigured } from "@/lib/supabase/admin";
import { escapeHtml, isEmailConfigured, sendEmail } from "@/lib/services/email";
import { siteUrl } from "@/lib/env";
import { Constants } from "@/lib/supabase/database.types";
import { ROLE_LABELS } from "@/lib/auth/permissions";

const ROLES = Constants.public.Enums.app_role;

const inviteSchema = z.object({
  email: z.email("Enter a valid email address.").max(254).transform((value) => value.trim().toLowerCase()),
  fullName: z.string().trim().min(2, "Enter the person's name.").max(120),
  role: z.enum(ROLES),
});

export type InviteResult = { ok: true; emailed: boolean; link?: string } | { ok: false; error: string; fieldErrors?: Record<string, string> };

/**
 * Invites a staff member. The account is created through the auth admin API
 * (server-side service role); the role is granted with the super admin's own
 * session so row-level security still applies. When email is not configured
 * the one-time link is returned so it can be shared over a secure channel.
 */
export async function inviteStaff(input: unknown): Promise<InviteResult> {
  const parsed = inviteSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { ok: false, error: "Please correct the highlighted fields.", fieldErrors };
  }
  const auth = await authorize("users");
  if (!auth.ok) return auth;
  if (!isServiceClientConfigured()) return { ok: false, error: "SUPABASE_SERVICE_ROLE_KEY is not configured on the server, so accounts cannot be created." };

  const { email, fullName, role } = parsed.data;
  const { data: existing } = await auth.supabase.from("profiles").select("id").ilike("email", email).maybeSingle();
  if (existing) return { ok: false, error: "An account with this email already exists. Grant the role from the staff list instead.", fieldErrors: { email: "Already registered." } };

  const { data, error } = await getServiceClient().auth.admin.generateLink({ type: "invite", email, options: { data: { full_name: fullName } } });
  if (error || !data.user || !data.properties?.hashed_token) return { ok: false, error: `The invitation could not be created: ${error?.message ?? "unknown error"}` };

  const { error: roleError } = await auth.supabase.from("user_roles").insert({ user_id: data.user.id, role, granted_by: auth.session.userId });
  if (roleError) {
    await getServiceClient().auth.admin.deleteUser(data.user.id);
    return { ok: false, error: describeDbError(roleError) };
  }

  const link = `${siteUrl}/admin/auth/confirm?token_hash=${encodeURIComponent(data.properties.hashed_token)}&type=invite&next=/admin/reset-password`;
  let emailed = false;
  if (isEmailConfigured()) {
    const sent = await sendEmail({
      to: [email],
      subject: "You have been invited to the RE-BANATEX dashboard",
      text: `Hello ${fullName},\n\nYou have been given ${ROLE_LABELS[role]} access to the RE-BANATEX website dashboard. Use this link to choose your password. It can be used once and expires in 24 hours.\n\n${link}\n`,
      html: `<p>Hello ${escapeHtml(fullName)},</p><p>You have been given <strong>${escapeHtml(ROLE_LABELS[role])}</strong> access to the RE-BANATEX website dashboard.</p><p><a href="${escapeHtml(link)}">Choose your password</a></p><p>The link can be used once and expires in 24 hours.</p>`,
    });
    emailed = sent.sent;
  }
  await logActivity(auth.supabase, auth.session, { action: "staff.invite", entityType: "profile", entityId: data.user.id, summary: `Invited ${email} as ${ROLE_LABELS[role]}` });
  return emailed ? { ok: true, emailed } : { ok: true, emailed, link };
}

export async function setStaffRole(input: unknown): Promise<ActionResult> {
  const parsed = z.object({ userId: z.guid(), role: z.enum(ROLES), grant: z.boolean() }).safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid request." };
  const auth = await authorize("users");
  if (!auth.ok) return auth;
  const { userId, role, grant } = parsed.data;

  if (!grant && role === "super_admin") {
    const { count } = await auth.supabase.from("user_roles").select("user_id", { count: "exact", head: true }).eq("role", "super_admin");
    if ((count ?? 0) <= 1) return { ok: false, error: "At least one super administrator must remain." };
  }
  const { error } = grant
    ? await auth.supabase.from("user_roles").upsert({ user_id: userId, role, granted_by: auth.session.userId }, { onConflict: "user_id,role", ignoreDuplicates: true })
    : await auth.supabase.from("user_roles").delete().eq("user_id", userId).eq("role", role);
  if (error) return { ok: false, error: describeDbError(error) };
  await logActivity(auth.supabase, auth.session, {
    action: grant ? "staff.role_grant" : "staff.role_revoke",
    entityType: "profile",
    entityId: userId,
    summary: `${grant ? "Granted" : "Removed"} the ${ROLE_LABELS[role]} role`,
  });
  return { ok: true };
}

export async function setStaffActive(input: unknown): Promise<ActionResult> {
  const parsed = z.object({ userId: z.guid(), active: z.boolean() }).safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid request." };
  const auth = await authorize("users");
  if (!auth.ok) return auth;
  if (parsed.data.userId === auth.session.userId && !parsed.data.active) return { ok: false, error: "You cannot deactivate your own account." };
  const { error } = await auth.supabase.from("profiles").update({ is_active: parsed.data.active }).eq("id", parsed.data.userId);
  if (error) return { ok: false, error: describeDbError(error) };
  // No session revocation is needed: every dashboard request and every RLS
  // check (has_role) verifies that the profile is still active.
  await logActivity(auth.supabase, auth.session, {
    action: parsed.data.active ? "staff.activate" : "staff.deactivate",
    entityType: "profile",
    entityId: parsed.data.userId,
    summary: parsed.data.active ? "Reactivated a staff account" : "Deactivated a staff account",
  });
  return { ok: true };
}
