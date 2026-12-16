import "server-only";
import { ICON_NAMES } from "@/components/ui/icon";
import { can } from "@/lib/auth/permissions";
import type { StaffSession } from "@/lib/auth/session";
import type { createSupabaseServerClient } from "@/lib/supabase/server";
import type { CollectionConfig } from "./collections";
import { loadRelationOptions } from "./collection-data";
import { getAdminLanguages } from "./languages";

/** Server-side preparation shared by the "new" and "edit" pages. */
export async function collectionFormProps(supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>, session: StaffSession, collection: CollectionConfig, itemId: string | null) {
  const languages = await getAdminLanguages(supabase);
  const defaultLocale = languages.find((language) => language.isDefault)?.code ?? "en";
  const relationOptions: Record<string, { value: string; label: string }[]> = {};
  for (const field of collection.fields) {
    if (field.type === "relation" && field.relation) {
      relationOptions[field.name] = await loadRelationOptions(supabase, field.relation, defaultLocale, itemId ?? undefined);
    }
  }
  return {
    languages,
    relationOptions,
    iconNames: ICON_NAMES,
    fields: collection.fields.map((field) => ({ ...field, locked: Boolean(field.capability && !can(session.roles, field.capability)) })),
    translatedFields: collection.translatedFields,
    titleField: collection.title,
  };
}
