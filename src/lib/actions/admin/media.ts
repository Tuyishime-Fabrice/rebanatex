"use server";

import { z } from "zod";
import { authorize, logActivity } from "@/lib/admin/guard";
import { describeDbError, type ActionResult } from "@/lib/admin/result";
import { IMAGE_MIME_TYPES, MAX_IMAGE_BYTES } from "@/lib/storage";

const BUCKETS = ["product-images", "gallery", "team", "media"] as const;

const registerSchema = z.object({
  bucket: z.enum(BUCKETS),
  path: z.string().min(3).max(300).regex(/^[A-Za-z0-9/_.-]+$/).refine((value) => !value.includes("..")),
  fileName: z.string().min(1).max(255),
  mimeType: z.string().max(100),
  sizeBytes: z.number().int().positive(),
  width: z.number().int().positive().max(20000).nullable(),
  height: z.number().int().positive().max(20000).nullable(),
  altText: z.string().max(200).optional(),
});

/**
 * Records an uploaded image in the media library after checking that the
 * object really exists in storage and matches the allowed types and sizes.
 */
export async function registerMediaAsset(input: unknown): Promise<ActionResult<{ storedPath: string }>> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid upload." };
  const auth = await authorize("content");
  if (!auth.ok) return auth;
  const { bucket, path } = parsed.data;
  const folder = path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "";
  const name = path.slice(path.lastIndexOf("/") + 1);
  const { data: listing, error: listError } = await auth.supabase.storage.from(bucket).list(folder, { search: name, limit: 5 });
  const object = listing?.find((entry) => entry.name === name);
  if (listError || !object) return { ok: false, error: "The uploaded file could not be found. Please upload it again." };
  const size = Number(object.metadata?.size ?? parsed.data.sizeBytes);
  const mime = String(object.metadata?.mimetype ?? parsed.data.mimeType);
  if (!(IMAGE_MIME_TYPES as readonly string[]).includes(mime) || size > MAX_IMAGE_BYTES[bucket]) {
    await auth.supabase.storage.from(bucket).remove([path]);
    return { ok: false, error: "This file type or size is not allowed." };
  }
  const { error } = await auth.supabase.from("media_assets").insert({
    bucket,
    path,
    file_name: parsed.data.fileName,
    mime_type: mime,
    size_bytes: size,
    width: parsed.data.width,
    height: parsed.data.height,
    alt_text: parsed.data.altText || null,
    uploaded_by: auth.session.userId,
  });
  if (error) return { ok: false, error: describeDbError(error) };
  return { ok: true, storedPath: `${bucket}/${path}` };
}

export async function updateMediaAlt(input: unknown): Promise<ActionResult> {
  const parsed = z.object({ id: z.guid(), altText: z.string().trim().max(200) }).safeParse(input);
  if (!parsed.success) return { ok: false, error: "Use at most 200 characters." };
  const auth = await authorize("content");
  if (!auth.ok) return auth;
  const { error } = await auth.supabase.from("media_assets").update({ alt_text: parsed.data.altText || null }).eq("id", parsed.data.id);
  if (error) return { ok: false, error: describeDbError(error) };
  return { ok: true };
}

/** Deletes a media file, unless it is still used by published or draft content. */
export async function deleteMediaAsset(id: string): Promise<ActionResult> {
  if (!z.guid().safeParse(id).success) return { ok: false, error: "Invalid request." };
  const auth = await authorize("content");
  if (!auth.ok) return auth;
  const { data: asset } = await auth.supabase.from("media_assets").select("bucket, path").eq("id", id).maybeSingle();
  if (!asset) return { ok: false, error: "The file no longer exists." };
  const stored = `${asset.bucket}/${asset.path}`;
  const usages = await findMediaUsages(auth.supabase, stored);
  if (usages.length) return { ok: false, error: `This image is still used by: ${usages.join(", ")}. Replace it there first.` };
  const { error: storageError } = await auth.supabase.storage.from(asset.bucket).remove([asset.path]);
  if (storageError) return { ok: false, error: storageError.message };
  const { error } = await auth.supabase.from("media_assets").delete().eq("id", id);
  if (error) return { ok: false, error: describeDbError(error) };
  await logActivity(auth.supabase, auth.session, { action: "media.delete", entityType: "media", entityId: id, summary: `Deleted media file ${asset.path}` });
  return { ok: true };
}

const IMAGE_COLUMNS: [string, string, string][] = [
  ["products", "product_images", "storage_path"],
  ["categories", "product_categories", "image_path"],
  ["team members", "team_members", "photo_path"],
  ["milestones", "milestones", "image_path"],
  ["process steps", "process_steps", "image_path"],
  ["services", "business_services", "image_path"],
  ["testimonials", "testimonials", "photo_path"],
  ["partners", "partners", "logo_path"],
  ["gallery", "gallery_items", "image_path"],
  ["news", "posts", "cover_image_path"],
  ["pages", "pages", "hero_image_path"],
  ["page social images", "pages", "og_image_path"],
  ["page sections", "page_sections", "image_path"],
  ["site settings", "site_settings", "logo_path"],
  ["site settings", "site_settings", "default_og_image_path"],
];

async function findMediaUsages(supabase: { from: (table: never) => unknown }, stored: string): Promise<string[]> {
  const { untyped } = await import("@/lib/admin/db");
  const db = untyped(supabase);
  const found = new Set<string>();
  await Promise.all(
    IMAGE_COLUMNS.map(async ([label, table, column]) => {
      const { count } = await db.from(table).select("*", { count: "exact", head: true }).eq(column, stored);
      if (count) found.add(label);
    }),
  );
  return [...found];
}
