import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { requireSupabasePublicEnv } from "@/lib/env";
import { serverEnv } from "@/lib/server-env";
import type { Database } from "./types";

let client: SupabaseClient<Database> | null = null;

/**
 * Service-role client. Bypasses RLS — use ONLY on the server for:
 *   - writing validated public form submissions,
 *   - issuing signed upload URLs for application documents,
 *   - staff invitations (auth admin API).
 * Never pass its results to the client unfiltered.
 */
export function getServiceClient(): SupabaseClient<Database> {
  const key = serverEnv.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not configured.");
  }
  if (!client) {
    const { url } = requireSupabasePublicEnv();
    client = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
    });
  }
  return client;
}

export function isServiceClientConfigured(): boolean {
  return Boolean(serverEnv.SUPABASE_SERVICE_ROLE_KEY);
}
