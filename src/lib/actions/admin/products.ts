"use server";

import { z } from "zod";
import { authorize, logActivity, refreshContent } from "@/lib/admin/guard";
import { describeDbError, type ActionResult } from "@/lib/admin/result";
import { TAGS } from "@/lib/content/tags";

const storedImage = z.string().regex(/^product-images\/[A-Za-z0-9/_.-]+$/).refine((value) => !value.includes(".."));

export async function addProductImage(input: unknown): Promise<ActionResult> {
  const parsed = z
    .object({
      productId: z.guid(),
      storedPath: storedImage,
      altText: z.string().trim().max(200).optional(),
      width: z.number().int().positive().nullable(),
      height: z.number().int().positive().nullable(),
    })
    .safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid image." };
  const auth = await authorize("content");
  if (!auth.ok) return auth;
  const { supabase } = auth;
  const { count } = await supabase.from("product_images").select("id", { count: "exact", head: true }).eq("product_id", parsed.data.productId);
  const { error } = await supabase.from("product_images").insert({
    product_id: parsed.data.productId,
    storage_path: parsed.data.storedPath,
    alt_text: parsed.data.altText || null,
    width: parsed.data.width,
    height: parsed.data.height,
    is_primary: !count,
    sort_order: count ?? 0,
  });
  if (error) return { ok: false, error: describeDbError(error) };
  refreshContent(TAGS.products);
  return { ok: true };
}

export async function updateProductImage(input: unknown): Promise<ActionResult> {
  const parsed = z.object({ id: z.guid(), altText: z.string().trim().max(200), sortOrder: z.number().int().min(0).max(1000) }).safeParse(input);
  if (!parsed.success) return { ok: false, error: "Alt text can be at most 200 characters." };
  const auth = await authorize("content");
  if (!auth.ok) return auth;
  const { error } = await auth.supabase.from("product_images").update({ alt_text: parsed.data.altText || null, sort_order: parsed.data.sortOrder }).eq("id", parsed.data.id);
  if (error) return { ok: false, error: describeDbError(error) };
  refreshContent(TAGS.products);
  return { ok: true };
}

export async function setPrimaryProductImage(imageId: string): Promise<ActionResult> {
  if (!z.guid().safeParse(imageId).success) return { ok: false, error: "Invalid request." };
  const auth = await authorize("content");
  if (!auth.ok) return auth;
  const { data: image } = await auth.supabase.from("product_images").select("product_id").eq("id", imageId).maybeSingle();
  if (!image) return { ok: false, error: "The image no longer exists." };
  // Only one primary image is allowed per product (unique index), so clear first.
  const { error: clearError } = await auth.supabase.from("product_images").update({ is_primary: false }).eq("product_id", image.product_id).eq("is_primary", true);
  if (clearError) return { ok: false, error: describeDbError(clearError) };
  const { error } = await auth.supabase.from("product_images").update({ is_primary: true }).eq("id", imageId);
  if (error) return { ok: false, error: describeDbError(error) };
  refreshContent(TAGS.products);
  return { ok: true };
}

/** Removes the image from the product. The file stays in the media library. */
export async function removeProductImage(imageId: string): Promise<ActionResult> {
  if (!z.guid().safeParse(imageId).success) return { ok: false, error: "Invalid request." };
  const auth = await authorize("content");
  if (!auth.ok) return auth;
  const { data: removed, error } = await auth.supabase.from("product_images").delete().eq("id", imageId).select("product_id, is_primary").maybeSingle();
  if (error) return { ok: false, error: describeDbError(error) };
  if (removed?.is_primary) {
    const { data: next } = await auth.supabase.from("product_images").select("id").eq("product_id", removed.product_id).order("sort_order").limit(1).maybeSingle();
    if (next) await auth.supabase.from("product_images").update({ is_primary: true }).eq("id", next.id);
  }
  refreshContent(TAGS.products);
  return { ok: true };
}

const specSchema = z.object({
  productId: z.guid(),
  defaultLocale: z.string().min(2).max(5),
  specs: z
    .array(z.record(z.string().min(2).max(5), z.object({ label: z.string().trim().max(80), value: z.string().trim().max(300) })))
    .max(40),
});

/** Replaces the product's specification list in one go. */
export async function saveProductSpecs(input: unknown): Promise<ActionResult> {
  const parsed = specSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Labels can be at most 80 characters and values 300." };
  const { productId, defaultLocale } = parsed.data;
  const specs = parsed.data.specs.filter((spec) => Object.values(spec).some((entry) => entry.label || entry.value));
  for (const [index, spec] of specs.entries()) {
    const main = spec[defaultLocale];
    if (!main?.label || !main.value) return { ok: false, error: `Row ${index + 1}: a label and a value are required in the default language.` };
    for (const [locale, entry] of Object.entries(spec)) {
      if ((entry.label && !entry.value) || (!entry.label && entry.value)) return { ok: false, error: `Row ${index + 1} (${locale.toUpperCase()}): fill in both the label and the value, or leave both empty.` };
    }
  }
  const auth = await authorize("content");
  if (!auth.ok) return auth;
  const { supabase, session } = auth;
  const { error: deleteError } = await supabase.from("product_specifications").delete().eq("product_id", productId);
  if (deleteError) return { ok: false, error: describeDbError(deleteError) };
  for (const [index, spec] of specs.entries()) {
    const { data: row, error } = await supabase.from("product_specifications").insert({ product_id: productId, sort_order: index }).select("id").single();
    if (error) return { ok: false, error: describeDbError(error) };
    const translations = Object.entries(spec)
      .filter(([, entry]) => entry.label && entry.value)
      .map(([locale, entry]) => ({ specification_id: row.id, locale, label: entry.label, value: entry.value }));
    const { error: trError } = await supabase.from("product_specification_translations").insert(translations);
    if (trError) return { ok: false, error: describeDbError(trError) };
  }
  await logActivity(supabase, session, { action: "products.specs", entityType: "products", entityId: productId, summary: `Updated product specifications (${specs.length})` });
  refreshContent(TAGS.products);
  return { ok: true };
}
