import { connection } from "next/server";
import { isSupabaseConfigured, publicEnv, siteUrl } from "@/lib/env";
import { serverEnv } from "@/lib/server-env";
import { isEmailConfigured } from "@/lib/services/email";
import { getServiceClient, isServiceClientConfigured } from "@/lib/supabase/admin";
import { getPublicClient } from "@/lib/supabase/public";

/**
 * Connection status for setting up the site: which settings are present
 * (yes/no only, never their values), the names of Supabase-related settings
 * Vercel provides, and whether the database answers. Not indexed (robots
 * disallows /api/).
 */
export async function GET() {
  await connection();

  const settings = {
    supabaseUrl: Boolean(publicEnv.NEXT_PUBLIC_SUPABASE_URL),
    supabasePublicKey: Boolean(publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    supabaseServiceKey: isServiceClientConfigured(),
    siteUrl,
    ipHashSalt: Boolean(serverEnv.IP_HASH_SALT),
    notificationEmail: Boolean(serverEnv.NOTIFICATION_EMAIL),
    emailSending: isEmailConfigured(),
  };
  // Names only, to spot variables added under another name or prefix.
  const supabaseVariableNames = Object.keys(process.env)
    .filter((name) => name.includes("SUPABASE"))
    .sort();

  const database: Record<string, string> = {};
  const publicClient = getPublicClient();
  if (!publicClient) {
    database.publicAccess = "not configured";
  } else {
    const { error } = await publicClient.from("products").select("id", { head: true, count: "exact" });
    database.publicAccess = error ? `error: ${error.message}` : "ok";
  }
  if (!isServiceClientConfigured() || !isSupabaseConfigured()) {
    database.serverAccess = "not configured";
  } else {
    try {
      const service = getServiceClient();
      const [{ error: authError }, { count, error: rolesError }] = await Promise.all([
        service.auth.admin.listUsers({ page: 1, perPage: 1 }),
        service.from("user_roles").select("user_id", { head: true, count: "exact" }).eq("role", "super_admin"),
      ]);
      database.serverAccess = authError ? `error: ${authError.message}` : "ok";
      database.superAdmins = rolesError ? `error: ${rolesError.message}` : String(count ?? 0);
    } catch (error) {
      database.serverAccess = `error: ${error instanceof Error ? error.message : "unknown"}`;
    }
  }

  return Response.json(
    { settings, supabaseVariableNames, database },
    { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } },
  );
}
