import "server-only";
import type { createSupabaseServerClient } from "@/lib/supabase/server";
import type { CollectionConfig, RelationKey } from "./collections";
import { untyped } from "./db";

type Client = Awaited<ReturnType<typeof createSupabaseServerClient>>;
type Row = Record<string, unknown>;

export interface ListItem {
  id: string;
  title: string;
  row: Row;
  translation: Row | undefined;
  locales: string[];
}

function pickDefault(translations: Row[] | undefined, defaultLocale: string): Row | undefined {
  return translations?.find((tr) => tr.locale === defaultLocale) ?? translations?.[0];
}

/** Loads all rows of a collection (collections are small: tens to a few hundred items). */
export async function loadCollectionList(supabase: Client, collection: CollectionConfig, defaultLocale: string): Promise<{ items: ListItem[]; error: string | null }> {
  const select = collection.translationTable ? `*, tr:${collection.translationTable}(*)` : "*";
  let query = untyped(supabase).from(collection.table).select(select).limit(2000);
  for (const order of collection.orderBy) query = query.order(order.column, { ascending: order.ascending, nullsFirst: false });
  const { data, error } = await query;
  const items = ((data ?? []) as unknown as Row[]).map((row) => {
    const translations = row.tr as Row[] | undefined;
    const translation = pickDefault(translations, defaultLocale);
    const titleSource = collection.title.source === "base" ? row : translation;
    return {
      id: String(row.id),
      row,
      translation,
      locales: (translations ?? []).map((tr) => String(tr.locale)),
      title: String(titleSource?.[collection.title.field] ?? "") || "(untitled)",
    };
  });
  return { items, error: error?.message ?? null };
}

export async function loadCollectionItem(supabase: Client, collection: CollectionConfig, id: string): Promise<{ row: Row; translations: Record<string, Row> } | null> {
  const select = collection.translationTable ? `*, tr:${collection.translationTable}(*)` : "*";
  const { data } = await untyped(supabase).from(collection.table).select(select).eq("id", id).maybeSingle();
  if (!data) return null;
  const row = data as unknown as Row;
  const translations: Record<string, Row> = {};
  for (const tr of (row.tr as Row[] | undefined) ?? []) translations[String(tr.locale)] = tr;
  return { row, translations };
}

/** Options for relation fields, labelled in the default language. */
export async function loadRelationOptions(supabase: Client, relation: RelationKey, defaultLocale: string, excludeId?: string): Promise<{ value: string; label: string }[]> {
  let options: { value: string; label: string }[] = [];
  if (relation === "categories") {
    const { data } = await supabase.from("product_categories").select("id, slug, product_category_translations(locale, name)").order("sort_order");
    options = (data ?? []).map((row) => ({
      value: row.id,
      label: row.product_category_translations.find((tr) => tr.locale === defaultLocale)?.name ?? row.slug,
    }));
  } else if (relation === "pages") {
    const { data } = await supabase.from("pages").select("id, key, page_translations(locale, title)").order("key");
    options = (data ?? []).map((row) => ({
      value: row.id,
      label: `${row.page_translations.find((tr) => tr.locale === defaultLocale)?.title ?? row.key} (${row.key})`,
    }));
  } else if (relation === "navigation") {
    const { data } = await supabase.from("navigation_items").select("id, menu, href, navigation_item_translations(locale, label)").is("parent_id", null).order("menu").order("sort_order");
    options = (data ?? []).map((row) => ({
      value: row.id,
      label: `${row.navigation_item_translations.find((tr) => tr.locale === defaultLocale)?.label ?? row.href} — ${row.menu}`,
    }));
  }
  return options.filter((option) => option.value !== excludeId);
}
