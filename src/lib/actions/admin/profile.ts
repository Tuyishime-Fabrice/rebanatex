"use server";

import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { logActivity } from "@/lib/admin/guard";
import { describeDbError, type ActionResult } from "@/lib/admin/result";
import { getStaffSession } from "@/lib/auth/session";
import { requireSupabasePublicEnv } from "@/lib/env";
import { rateLimit } from "@/lib/services/rate-limit";
import { getRequestMeta } from "@/lib/services/request-meta";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type FieldResult = ActionResult | { ok: false; error: string; fieldErrors: Record<string, string> };

export async function updateProfileName(input: unknown): Promise<FieldResult> {
  const parsed = z.object({ fullName: z.string().trim().min(2, "Enter your name.").max(120) }).safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please correct the highlighted fields.", fieldErrors: { fullName: parsed.error.issues[0]?.message ?? "Invalid name." } };
  const session = await getStaffSession();
  if (!session || !session.roles.length) return { ok: false, error: "Your session has expired. Please sign in again." };
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("profiles").update({ full_name: parsed.data.fullName }).eq("id", session.userId);
  if (error) return { ok: false, error: describeDbError(error) };
  return { ok: true };
}

const passwordSchema = z
  .object({
    current: z.string().min(1, "Enter your current password.").max(200),
    password: z.string().min(12, "Use at least 12 characters.").max(200),
    confirm: z.string(),
  })
  .refine((value) => value.password === value.confirm, { path: ["confirm"], message: "The passwords do not match." })
  .refine((value) => value.password !== value.current, { path: ["password"], message: "Choose a password different from the current one." });

/** Changes the signed-in user's password after re-checking the current one. */
export async function changePassword(input: unknown): Promise<FieldResult> {
  const parsed = passwordSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { ok: false, error: "Please correct the highlighted fields.", fieldErrors };
  }
  const session = await getStaffSession();
  if (!session || !session.roles.length) return { ok: false, error: "Your session has expired. Please sign in again." };
  const { ipHash } = await getRequestMeta();
  if (!(await rateLimit(`password-change:${session.userId}:${ipHash}`, 5, 900))) return { ok: false, error: "Too many attempts. Please wait 15 minutes." };

  // Verify the current password with a throwaway client so the browser session is untouched.
  const { url, anonKey } = requireSupabasePublicEnv();
  const verifier = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error: verifyError } = await verifier.auth.signInWithPassword({ email: session.email, password: parsed.data.current });
  if (verifyError) return { ok: false, error: "Please correct the highlighted fields.", fieldErrors: { current: "The current password is not correct." } };
  await verifier.auth.signOut({ scope: "local" });

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { ok: false, error: error.message };
  await logActivity(supabase, session, { action: "profile.password", entityType: "profile", entityId: session.userId, summary: "Changed their password" });
  return { ok: true };
}
