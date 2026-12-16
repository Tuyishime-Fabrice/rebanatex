import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured, requireSupabasePublicEnv } from "@/lib/env";
import type { Database } from "./types";

let client: SupabaseClient<Database> | null = null;

/**
 * Cookie-less client using the anon key. Used for public, cacheable reads
 * (inside `use cache` scopes) — it can only see what RLS exposes to visitors.
 */
export function getPublicClient(): SupabaseClient<Database> | null {
  if (!isSupabaseConfigured()) return null;
  if (!client) {
    const { url, anonKey } = requireSupabasePublicEnv();
    client = createClient<Database>(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
    });
  }
  return client;
}
