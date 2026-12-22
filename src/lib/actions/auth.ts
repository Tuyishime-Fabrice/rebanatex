"use server";

import { redirect, unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { getServiceClient, isServiceClientConfigured } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/env";
import { escapeHtml, isEmailConfigured, sendEmail } from "@/lib/services/email";
import { getRequestMeta } from "@/lib/services/request-meta";
import { rateLimit } from "@/lib/services/rate-limit";
import type { ActionResult } from "@/lib/admin/result";

const credentialsSchema = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(200),
  next: z.string().max(300).optional(),
});

/** Only allow redirects back into the dashboard. */
function safeNext(next: string | undefined): string {
  return next && next.startsWith("/admin") && !next.startsWith("//") && !next.startsWith("/admin/login") ? next : "/admin";
}

export async function signIn(input: unknown): Promise<ActionResult> {
  try {
    return await attemptSignIn(input);
  } catch (error) {
    // Let the redirect after a successful sign-in through.
    unstable_rethrow(error);
    console.error("[auth] sign-in failed", error);
    const message = error instanceof Error ? error.message : "";
    return {
      ok: false,
      error: /not configured/i.test(message)
        ? "Sign-in is not available: the website is not connected to Supabase. Check the Supabase settings in Vercel and redeploy (see /api/health)."
        : "Sign-in failed because of a server problem. See /api/health for the website's connection status.",
    };
  }
}

async function attemptSignIn(input: unknown): Promise<ActionResult> {
  const parsed = credentialsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Enter your email address and password." };
  const { ipHash } = await getRequestMeta();
  if (!(await rateLimit(`login:${ipHash}`, 10, 900))) {
    return { ok: false, error: "Too many sign-in attempts. Please wait 15 minutes and try again." };
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email: parsed.data.email, password: parsed.data.password });
  if (error || !data.user) return { ok: false, error: "The email address or password is incorrect." };

  const [{ data: profile }, { data: roles }] = await Promise.all([
    supabase.from("profiles").select("is_active").eq("id", data.user.id).maybeSingle(),
    supabase.from("user_roles").select("role").eq("user_id", data.user.id),
  ]);
  if (!profile?.is_active || !roles?.length) {
    await supabase.auth.signOut();
    return { ok: false, error: "This account does not have dashboard access. Contact a super administrator." };
  }
  await supabase.from("profiles").update({ last_seen_at: new Date().toISOString() }).eq("id", data.user.id);
  redirect(safeNext(parsed.data.next));
}

export async function signOut(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

/**
 * Sends a password-reset link. The response is identical whether or not the
 * address has an account, so it cannot be used to discover staff emails.
 */
export async function requestPasswordReset(input: unknown): Promise<ActionResult> {
  const parsed = z.object({ email: z.email().max(254) }).safeParse(input);
  if (!parsed.success) return { ok: false, error: "Enter a valid email address." };
  if (!isServiceClientConfigured() || !isEmailConfigured()) {
    return { ok: false, error: "Password reset emails are not configured. Ask a super administrator to reset your password." };
  }
  const { ipHash } = await getRequestMeta();
  if (!(await rateLimit(`reset:${ipHash}`, 5, 3600))) return { ok: false, error: "Too many requests. Please try again later." };

  const { data, error } = await getServiceClient().auth.admin.generateLink({ type: "recovery", email: parsed.data.email });
  if (!error && data.properties?.hashed_token) {
    const link = `${siteUrl}/admin/auth/confirm?token_hash=${encodeURIComponent(data.properties.hashed_token)}&type=recovery&next=/admin/reset-password`;
    await sendEmail({
      to: [parsed.data.email],
      subject: "Reset your RE-BANATEX dashboard password",
      text: `Use this link to choose a new password. It expires in one hour and can be used once.\n\n${link}\n\nIf you did not request this, you can ignore this email.`,
      html: `<p>Use the link below to choose a new password. It expires in one hour and can be used once.</p><p><a href="${escapeHtml(link)}">Choose a new password</a></p><p>If you did not request this, you can ignore this email.</p>`,
    });
  }
  return { ok: true };
}

const passwordSchema = z
  .object({ password: z.string().min(12, "Use at least 12 characters.").max(200), confirm: z.string() })
  .refine((value) => value.password === value.confirm, { path: ["confirm"], message: "The passwords do not match." });

/** Sets a new password for the signed-in user (after a reset or invitation link). */
export async function updatePassword(input: unknown): Promise<ActionResult> {
  const parsed = passwordSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[issue.path.join(".")] ??= issue.message;
    return { ok: false, error: "Please correct the highlighted fields.", fieldErrors };
  }
  const supabase = await createSupabaseServerClient();
  const { data: user } = await supabase.auth.getUser();
  if (!user.user) return { ok: false, error: "Your reset link has expired. Request a new one." };
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}
