import "server-only";
import { updateTag } from "next/cache";
import { getStaffSession, type StaffSession } from "@/lib/auth/session";
import { can, type Capability } from "@/lib/auth/permissions";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ContentTag } from "@/lib/content/tags";

/**
 * Authorizes a dashboard Server Action. Returns the session and a Supabase
 * client carrying the user's own session, so RLS applies to every query as a
 * second line of defence.
 */
export async function authorize(capability: Capability) {
  const session = await getStaffSession();
  if (!session || !session.isActive || !session.roles.length) return { ok: false as const, error: "Your session has expired. Please sign in again." };
  if (!can(session.roles, capability)) return { ok: false as const, error: "You do not have permission to do this." };
  const supabase = await createSupabaseServerClient();
  return { ok: true as const, session, supabase };
}

/** Records an audit entry (failures are logged, never block the action). */
export async function logActivity(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  session: StaffSession,
  entry: { action: string; entityType: string; entityId?: string | null; summary: string; metadata?: Record<string, unknown> },
) {
  const { error } = await supabase.from("activity_log").insert({
    actor_id: session.userId,
    action: entry.action,
    entity_type: entry.entityType,
    entity_id: entry.entityId ?? null,
    summary: entry.summary.slice(0, 500),
    metadata: (entry.metadata ?? {}) as never,
  });
  if (error) console.error("[activity_log]", error.message);
}

/** Expires cached public content so visitors see the change immediately. */
export function refreshContent(...tags: ContentTag[]) {
  for (const tag of new Set(tags)) updateTag(tag);
}
