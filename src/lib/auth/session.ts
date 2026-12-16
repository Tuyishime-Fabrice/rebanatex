import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import type { AppRole } from "@/lib/supabase/types";
import { can, type Capability } from "./permissions";

export interface StaffSession {
  userId: string;
  email: string;
  fullName: string | null;
  roles: AppRole[];
  isActive: boolean;
}

/**
 * The signed-in user, verified with the auth server (getUser), plus their
 * profile and roles. Cached per request.
 */
export const getStaffSession = cache(async (): Promise<StaffSession | null> => {
  if (!isSupabaseConfigured()) return null;
  // Session checks read the clock (token expiry): always evaluate per request.
  await io();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  const [{ data: profile }, { data: roles }] = await Promise.all([
    supabase.from("profiles").select("email, full_name, is_active").eq("id", data.user.id).maybeSingle(),
    supabase.from("user_roles").select("role").eq("user_id", data.user.id),
  ]);
  return {
    userId: data.user.id,
    email: profile?.email ?? data.user.email ?? "",
    fullName: profile?.full_name ?? null,
    isActive: profile?.is_active ?? false,
    roles: profile?.is_active ? (roles ?? []).map((row) => row.role) : [],
  };
});

/**
 * Server-side gate for dashboard pages. Redirects signed-out users to the
 * login page and users without the capability to the access-denied page.
 */
export async function requireStaff(capability?: Capability): Promise<StaffSession> {
  const session = await getStaffSession();
  if (!session) redirect("/admin/login");
  if (!session.isActive || session.roles.length === 0) redirect("/admin/login?error=no-access");
  if (capability && !can(session.roles, capability)) redirect("/admin/denied");
  return session;
}
