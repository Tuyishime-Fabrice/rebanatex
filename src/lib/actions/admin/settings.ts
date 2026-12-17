"use server";

import { z } from "zod";
import { authorize, logActivity, refreshContent } from "@/lib/admin/guard";
import { describeDbError, type ActionResult } from "@/lib/admin/result";
import { TAGS } from "@/lib/content/tags";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Use at most ${max} characters.`)
    .transform((value) => value || null);
const optionalEmail = z
  .string()
  .trim()
  .max(254)
  .refine((value) => !value || z.email().safeParse(value).success, "Enter a valid email address.")
  .transform((value) => value || null);
const httpsUrl = z
  .string()
  .trim()
  .max(500)
  .refine((value) => !value || /^https:\/\/[^\s]+$/.test(value), "Use a full https:// address.")
  .transform((value) => value || null);
const coordinate = (min: number, max: number) =>
  z
    .string()
    .trim()
    .refine((value) => !value || (/^-?\d+(\.\d+)?$/.test(value) && Number(value) >= min && Number(value) <= max), `Enter a number between ${min} and ${max}.`)
    .transform((value) => (value ? Number(value) : null));
const storedImage = z
  .string()
  .trim()
  .refine((value) => !value || /^media\/[A-Za-z0-9/_.-]+$/.test(value), "Upload the image again.")
  .transform((value) => value || null);

const settingsSchema = z.object({
  company_name: z.string().trim().min(2, "Enter the company name.").max(120),
  legal_name: optionalText(200),
  contact_email: optionalEmail,
  sales_email: optionalEmail,
  careers_email: optionalEmail,
  phone: z
    .string()
    .trim()
    .refine((value) => !value || /^\+?[0-9 ()-]{7,20}$/.test(value), "Enter a phone number such as +250 788 000 000.")
    .transform((value) => value || null),
  whatsapp_number: z
    .string()
    .transform((value) => value.replace(/[\s()-]/g, ""))
    .refine((value) => !value || /^\+?[0-9]{8,15}$/.test(value), "Use international format, digits only, e.g. +250788000000.")
    .transform((value) => value || null),
  street_address: optionalText(200),
  city: optionalText(80),
  country: optionalText(80),
  latitude: coordinate(-90, 90),
  longitude: coordinate(-180, 180),
  map_embed_url: z
    .string()
    .trim()
    .refine((value) => !value || /^https:\/\/(www\.)?google\.com\/maps\/embed/.test(value), "Paste the src address from Google Maps → Share → Embed a map (starts with https://www.google.com/maps/embed).")
    .transform((value) => value || null),
  facebook_url: httpsUrl,
  instagram_url: httpsUrl,
  linkedin_url: httpsUrl,
  x_url: httpsUrl,
  youtube_url: httpsUrl,
  tiktok_url: httpsUrl,
  logo_path: storedImage,
  default_og_image_path: storedImage,
  announcement_href: z
    .string()
    .trim()
    .refine((value) => !value || /^(\/[^\s]*|https:\/\/[^\s]+)$/.test(value), "Use a path such as /products or a full https:// address.")
    .transform((value) => value || null),
  notification_emails: z
    .string()
    .transform((value) => [...new Set(value.split(/[\s,;]+/).map((item) => item.trim().toLowerCase()).filter(Boolean))])
    .refine((list) => list.length <= 10, "Add at most 10 recipients.")
    .refine((list) => list.every((item) => z.email().safeParse(item).success), "One of the notification addresses is not a valid email."),
});

const translationSchema = z.object({
  announcement: optionalText(200),
  announcement_label: optionalText(60),
  delivery_note: optionalText(1000),
  tagline: optionalText(200),
  footer_about: optionalText(600),
  opening_hours: optionalText(300),
  address_note: optionalText(300),
});

export type SettingsResult = ActionResult | { ok: false; error: string; fieldErrors: Record<string, string> };

export async function saveSiteSettings(formData: FormData): Promise<SettingsResult> {
  const auth = await authorize("settings");
  if (!auth.ok) return auth;
  const raw = Object.fromEntries(Object.keys(settingsSchema.shape).map((key) => [key, String(formData.get(key) ?? "")]));
  const parsed = settingsSchema.safeParse(raw);
  const fieldErrors: Record<string, string> = {};
  if (!parsed.success) for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;

  const { data: languages } = await auth.supabase.from("languages").select("code");
  const translations: { locale: string; values: z.infer<typeof translationSchema> }[] = [];
  for (const { code } of languages ?? []) {
    const rawTr = Object.fromEntries(Object.keys(translationSchema.shape).map((key) => [key, String(formData.get(`t.${code}.${key}`) ?? "")]));
    const result = translationSchema.safeParse(rawTr);
    if (!result.success) for (const issue of result.error.issues) fieldErrors[`t.${code}.${String(issue.path[0])}`] ??= issue.message;
    else translations.push({ locale: code, values: result.data });
  }
  if (!parsed.success || Object.keys(fieldErrors).length) return { ok: false, error: "Please correct the highlighted fields.", fieldErrors };

  // The single settings row is created by the reference-data migration; it is only ever updated.
  const { data: updated, error } = await auth.supabase.from("site_settings").update({ ...parsed.data, updated_by: auth.session.userId }).eq("id", true).select("id");
  if (error) return { ok: false, error: describeDbError(error) };
  if (!updated?.length) return { ok: false, error: "The settings record is missing. Run the database migrations (supabase db push) and try again." };

  const filled = translations.filter((tr) => Object.values(tr.values).some(Boolean));
  const empty = translations.filter((tr) => !Object.values(tr.values).some(Boolean)).map((tr) => tr.locale);
  if (filled.length) {
    const { error: trError } = await auth.supabase
      .from("site_settings_translations")
      .upsert(filled.map((tr) => ({ settings_id: true, locale: tr.locale, ...tr.values })), { onConflict: "settings_id,locale" });
    if (trError) return { ok: false, error: describeDbError(trError) };
  }
  if (empty.length) await auth.supabase.from("site_settings_translations").delete().in("locale", empty);

  await logActivity(auth.supabase, auth.session, { action: "settings.update", entityType: "site_settings", summary: "Updated site settings" });
  refreshContent(TAGS.settings);
  return { ok: true };
}
