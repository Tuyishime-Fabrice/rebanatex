import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Untyped view of a Supabase client for the config-driven CMS, whose table
 * names come from the static collection config rather than literals.
 */
export function untyped(client: unknown): SupabaseClient {
  return client as SupabaseClient;
}
