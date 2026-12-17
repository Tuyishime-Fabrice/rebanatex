import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/ui";
import { SettingsForm } from "@/components/admin/settings-form";
import { getAdminLanguages } from "@/lib/admin/languages";
import { requireStaff } from "@/lib/auth/session";
import { isEmailConfigured } from "@/lib/services/email";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Site settings" };

export default async function SettingsPage() {
  await requireStaff("settings");
  const supabase = await createSupabaseServerClient();
  const [{ data: settings }, { data: translations }, languages] = await Promise.all([
    supabase.from("site_settings").select("*").maybeSingle(),
    supabase.from("site_settings_translations").select("locale, tagline, footer_about, opening_hours, address_note, announcement, announcement_label, delivery_note"),
    getAdminLanguages(supabase),
  ]);
  const base = Object.fromEntries(
    Object.entries(settings ?? {}).map(([key, value]) => [key, Array.isArray(value) ? value.join("\n") : value === null || value === undefined ? "" : String(value)]),
  );
  const tr = Object.fromEntries(
    (translations ?? []).map((row) => [
      row.locale,
      Object.fromEntries(Object.entries(row).filter(([key]) => key !== "locale").map(([key, value]) => [key, value ?? ""])) as Record<string, string>,
    ]),
  );
  return (
    <>
      <PageHeader title="Site settings" description="Company details, contact channels and social links shown across the website, and who receives form notifications." />
      <SettingsForm base={base} translations={tr} languages={languages} emailConfigured={isEmailConfigured()} />
    </>
  );
}
