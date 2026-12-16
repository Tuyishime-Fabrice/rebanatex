"use server";

import { z } from "zod";
import { authorize, logActivity, refreshContent } from "@/lib/admin/guard";
import { getCollection } from "@/lib/admin/collections";
import { parseSubmission } from "@/lib/admin/collection-schema";
import { getAdminLanguages } from "@/lib/admin/languages";
import { untyped } from "@/lib/admin/db";
import { describeDbError, type ActionResult } from "@/lib/admin/result";
import { can } from "@/lib/auth/permissions";

type Row = Record<string, unknown>;

/**
 * Creates or updates any configured collection item and its translations.
 * Authorization: the collection's capability (checked here) plus RLS on every
 * table (enforced by Postgres for the signed-in user).
 */
export async function saveCollectionItem(collectionKey: string, itemId: string | null, formData: FormData): Promise<ActionResult<{ id: string }>> {
  const collection = getCollection(collectionKey);
  if (!collection) return { ok: false, error: "Unknown collection." };
  if (itemId !== null && !z.guid().safeParse(itemId).success) return { ok: false, error: "Invalid record." };
  const isNew = itemId === null;
  if (isNew && !collection.canCreate) return { ok: false, error: "New items cannot be added here." };

  const auth = await authorize(collection.capability);
  if (!auth.ok) return auth;
  const { supabase, session } = auth;
  // Loosely typed table access: table names come from the static config above.
  const db = untyped(supabase);

  const languages = await getAdminLanguages(supabase);
  const defaultLocale = languages.find((language) => language.isDefault)?.code ?? "en";
  const parsed = parseSubmission(collection, formData, {
    isNew,
    locales: languages.map((language) => language.code),
    defaultLocale,
    allowedField: (field) => !field.capability || can(session.roles, field.capability),
  });
  if (Object.keys(parsed.fieldErrors).length) {
    return { ok: false, error: "Please correct the highlighted fields.", fieldErrors: parsed.fieldErrors };
  }

  const base: Row = { ...parsed.base };
  if (isNew && collection.creatorColumn) base[collection.creatorColumn] = session.userId;
  if (collection.key === "products") base.updated_by = session.userId;

  let id = itemId;
  if (isNew) {
    const { data, error } = await db.from(collection.table).insert(base).select("id").single();
    if (error) return { ok: false, error: describeDbError(error), fieldErrors: fieldErrorFromDb(error) };
    id = (data as { id: string }).id;
  } else {
    const { error, count } = await db.from(collection.table).update(base, { count: "exact" }).eq("id", id!);
    if (error) return { ok: false, error: describeDbError(error), fieldErrors: fieldErrorFromDb(error) };
    if (!count) return { ok: false, error: "The record could not be saved (it may have been deleted, or your role cannot edit it)." };
  }

  if (collection.translationTable && collection.translationFk) {
    const upserts: Row[] = [];
    const removals: string[] = [];
    for (const [locale, values] of Object.entries(parsed.translations)) {
      if (values === null) removals.push(locale);
      else upserts.push({ ...values, [collection.translationFk]: id, locale });
    }
    if (upserts.length) {
      const { error } = await db.from(collection.translationTable).upsert(upserts, { onConflict: `${collection.translationFk},locale` });
      if (error) {
        if (isNew) await db.from(collection.table).delete().eq("id", id!);
        return { ok: false, error: `The translations could not be saved: ${describeDbError(error)}` };
      }
    }
    if (removals.length) {
      await db.from(collection.translationTable).delete().eq(collection.translationFk, id!).in("locale", removals);
    }
  }

  const title = collection.title.source === "base" ? parsed.base[collection.title.field] : parsed.translations[defaultLocale]?.[collection.title.field];
  await logActivity(supabase, session, {
    action: `${collection.key}.${isNew ? "create" : "update"}`,
    entityType: collection.key,
    entityId: id,
    summary: `${isNew ? "Created" : "Updated"} ${collection.singular} “${String(title ?? id)}”`,
  });
  refreshContent(...collection.tags);
  return { ok: true, id: id! };
}

export async function deleteCollectionItem(collectionKey: string, itemId: string): Promise<ActionResult> {
  const collection = getCollection(collectionKey);
  if (!collection || !collection.canDelete) return { ok: false, error: "Items in this collection cannot be deleted." };
  if (!z.guid().safeParse(itemId).success) return { ok: false, error: "Invalid record." };
  const auth = await authorize(collection.capability);
  if (!auth.ok) return auth;
  const db = untyped(auth.supabase);
  const { error, count } = await db.from(collection.table).delete({ count: "exact" }).eq("id", itemId);
  if (error) return { ok: false, error: describeDbError(error) };
  if (!count) return { ok: false, error: "The record could not be deleted (it may already be gone, or your role cannot delete it)." };
  await logActivity(auth.supabase, auth.session, { action: `${collection.key}.delete`, entityType: collection.key, entityId: itemId, summary: `Deleted a ${collection.singular}` });
  refreshContent(...collection.tags);
  return { ok: true };
}

/** Points unique-constraint violations at the field that caused them. */
function fieldErrorFromDb(error: { code?: string; message: string }): Record<string, string> | undefined {
  if (error.code !== "23505") return undefined;
  for (const column of ["slug", "sku", "key", "step_number"]) {
    if (error.message.includes(column)) return { [`f.${column}`]: "This value is already used by another record." };
  }
  return undefined;
}
