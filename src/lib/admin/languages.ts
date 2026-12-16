import "server-only";
import type { createSupabaseServerClient } from "@/lib/supabase/server";

export interface AdminLanguage {
  code: string;
  name: string;
  isDefault: boolean;
  isEnabled: boolean;
}

/** All configured languages (enabled or not), default first, so translations can be prepared before a language goes live. */
export async function getAdminLanguages(supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>): Promise<AdminLanguage[]> {
  const { data } = await supabase.from("languages").select("code, name, is_default, is_enabled, sort_order").order("sort_order");
  const rows = (data ?? []).map((row) => ({ code: row.code, name: row.name, isDefault: row.is_default, isEnabled: row.is_enabled }));
  if (!rows.length) return [{ code: "en", name: "English", isDefault: true, isEnabled: true }];
  return rows.sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
}
