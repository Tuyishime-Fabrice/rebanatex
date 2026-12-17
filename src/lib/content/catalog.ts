import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { defaultLocale } from "@/i18n/config";
import { getPublicClient } from "@/lib/supabase/public";
import type { Enums } from "@/lib/supabase/types";
import { TAGS } from "./tags";
import { localesFor, logQueryError, pickTranslation } from "./translate";

export type Availability = Enums<"product_availability">;
export type PriceType = Enums<"product_price_type">;
export const AVAILABILITIES: Availability[] = ["in_stock", "made_to_order", "limited", "out_of_stock"];
export const PRODUCT_SORTS = ["featured", "newest", "name", "relevance"] as const;
export type ProductSort = (typeof PRODUCT_SORTS)[number];
export const PRODUCTS_PER_PAGE = 12;

export interface ProductCard {
  id: string;
  slug: string;
  name: string;
  shortDescription: string | null;
  material: string | null;
  tags: string[];
  priceType: PriceType;
  price: number | null;
  currency: string;
  unit: string | null;
  availability: Availability;
  isFeatured: boolean;
  categorySlug: string | null;
  categoryName: string | null;
  imagePath: string | null;
  imageAlt: string | null;
}

export interface ProductListParams {
  locale: string;
  search?: string;
  category?: string;
  availability?: Availability;
  sort?: ProductSort;
  page?: number;
  featuredOnly?: boolean;
  limit?: number;
}

export async function listProducts(params: ProductListParams): Promise<{ items: ProductCard[]; total: number }> {
  "use cache";
  cacheLife("content");
  cacheTag(TAGS.products, TAGS.categories);

  const supabase = getPublicClient();
  if (!supabase) return { items: [], total: 0 };
  const limit = params.limit ?? PRODUCTS_PER_PAGE;
  const page = Math.max(1, params.page ?? 1);
  const search = params.search?.trim().slice(0, 100) || null;

  const { data, error } = await supabase.rpc("list_products", {
    p_locale: params.locale,
    p_fallback: defaultLocale,
    p_search: search ?? undefined,
    p_category_slug: params.category ?? undefined,
    p_availability: params.availability ?? undefined,
    p_featured_only: params.featuredOnly ?? false,
    p_sort: search && (!params.sort || params.sort === "featured") ? "relevance" : (params.sort ?? "featured"),
    p_limit: limit,
    p_offset: (page - 1) * limit,
  });
  logQueryError("list_products", error);

  const rows = data ?? [];
  return {
    total: rows[0] ? Number(rows[0].total_count) : 0,
    items: rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      shortDescription: row.short_description,
      material: row.material,
      tags: row.tags ?? [],
      priceType: row.price_type,
      price: row.price === null ? null : Number(row.price),
      currency: row.currency,
      unit: row.unit,
      availability: row.availability,
      isFeatured: row.is_featured,
      categorySlug: row.category_slug,
      categoryName: row.category_name,
      imagePath: row.image_path,
      imageAlt: row.image_alt,
    })),
  };
}

export interface ProductCategory {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  imagePath: string | null;
}

export async function getProductCategories(locale: string): Promise<ProductCategory[]> {
  "use cache";
  cacheLife("content");
  cacheTag(TAGS.categories);
  const supabase = getPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("product_categories")
    .select("id, slug, image_path, product_category_translations(locale, name, description)")
    .eq("is_published", true)
    .in("product_category_translations.locale", localesFor(locale))
    .order("sort_order");
  logQueryError("product_categories", error);
  return (data ?? []).flatMap((row) => {
    const tr = pickTranslation(row.product_category_translations, locale);
    return tr ? [{ id: row.id, slug: row.slug, name: tr.name, description: tr.description, imagePath: row.image_path }] : [];
  });
}

/** Number of published products per category slug (shop filter chips). */
export async function getCategoryCounts(): Promise<Record<string, number>> {
  "use cache";
  cacheLife("content");
  cacheTag(TAGS.products, TAGS.categories);
  const supabase = getPublicClient();
  if (!supabase) return {};
  const { data, error } = await supabase.rpc("product_category_counts");
  logQueryError("product_category_counts", error);
  return Object.fromEntries((data ?? []).map((row) => [row.category_slug, Number(row.product_count)]));
}

export interface ProductDetail extends ProductCard {
  sku: string | null;
  categoryId: string | null;
  description: string | null;
  careInstructions: string | null;
  minOrderQuantity: number | null;
  leadTimeDays: number | null;
  metaTitle: string | null;
  metaDescription: string | null;
  updatedAt: string;
  highlights: string[];
  images: { id: string; path: string; alt: string | null; width: number | null; height: number | null }[];
  specifications: { id: string; label: string; value: string }[];
}

export async function getProduct(slug: string, locale: string): Promise<ProductDetail | null> {
  "use cache";
  cacheLife("content");
  cacheTag(TAGS.products, `${TAGS.products}:${slug}`);
  const supabase = getPublicClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("products")
    .select(
      `id, slug, sku, category_id, price_type, price, currency, unit, min_order_quantity, availability,
       lead_time_days, is_featured, updated_at,
       product_translations(locale, name, short_description, description, material, care_instructions, meta_title, meta_description, highlights, tags),
       product_images(id, storage_path, alt_text, width, height, is_primary, sort_order),
       product_specifications(id, sort_order, product_specification_translations(locale, label, value)),
       product_categories(slug, product_category_translations(locale, name))`,
    )
    .eq("slug", slug)
    .eq("status", "published")
    .in("product_translations.locale", localesFor(locale))
    .maybeSingle();
  logQueryError(`product(${slug})`, error);
  if (!data) return null;
  const tr = pickTranslation(data.product_translations, locale);
  if (!tr) return null;

  const images = [...(data.product_images ?? [])]
    .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order)
    .map((image) => ({ id: image.id, path: image.storage_path, alt: image.alt_text, width: image.width, height: image.height }));

  const specifications = [...(data.product_specifications ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .flatMap((spec) => {
      const str = pickTranslation(spec.product_specification_translations, locale);
      return str ? [{ id: spec.id, label: str.label, value: str.value }] : [];
    });

  const category = data.product_categories;
  return {
    id: data.id,
    slug: data.slug,
    sku: data.sku,
    categoryId: data.category_id,
    name: tr.name,
    shortDescription: tr.short_description,
    description: tr.description,
    material: tr.material,
    tags: tr.tags ?? [],
    highlights: tr.highlights ?? [],
    careInstructions: tr.care_instructions,
    metaTitle: tr.meta_title,
    metaDescription: tr.meta_description,
    priceType: data.price_type,
    price: data.price === null ? null : Number(data.price),
    currency: data.currency,
    unit: data.unit,
    minOrderQuantity: data.min_order_quantity,
    leadTimeDays: data.lead_time_days,
    availability: data.availability,
    isFeatured: data.is_featured,
    categorySlug: category?.slug ?? null,
    categoryName: category ? (pickTranslation(category.product_category_translations, locale)?.name ?? null) : null,
    imagePath: images[0]?.path ?? null,
    imageAlt: images[0]?.alt ?? null,
    updatedAt: data.updated_at,
    images,
    specifications,
  };
}

export async function getRelatedProducts(product: Pick<ProductDetail, "id" | "categorySlug">, locale: string): Promise<ProductCard[]> {
  const sameCategory = product.categorySlug
    ? await listProducts({ locale, category: product.categorySlug, limit: 5 })
    : { items: [] };
  let related = sameCategory.items.filter((item) => item.id !== product.id);
  if (related.length < 4) {
    const featured = await listProducts({ locale, featuredOnly: true, limit: 8 });
    for (const item of featured.items) {
      if (item.id !== product.id && !related.some((r) => r.id === item.id)) related.push(item);
    }
  }
  related = related.slice(0, 4);
  return related;
}

/** Lightweight lookup used by the quotation list (client sends product ids). */
export async function getProductsByIds(ids: string[], locale: string): Promise<ProductCard[]> {
  "use cache";
  cacheLife("content");
  cacheTag(TAGS.products);
  const supabase = getPublicClient();
  if (!supabase || ids.length === 0) return [];
  const { data, error } = await supabase
    .from("products")
    .select("id, slug, price_type, price, currency, unit, availability, is_featured, product_translations(locale, name, short_description, material), product_images(storage_path, alt_text, is_primary, sort_order)")
    .in("id", ids.slice(0, 50))
    .eq("status", "published")
    .in("product_translations.locale", localesFor(locale));
  logQueryError("products(ids)", error);
  return (data ?? []).flatMap((row) => {
    const tr = pickTranslation(row.product_translations, locale);
    if (!tr) return [];
    const image = [...(row.product_images ?? [])].sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order)[0];
    return [{
      id: row.id, slug: row.slug, name: tr.name, shortDescription: tr.short_description, material: tr.material, tags: [],
      priceType: row.price_type, price: row.price === null ? null : Number(row.price), currency: row.currency,
      unit: row.unit, availability: row.availability, isFeatured: row.is_featured, categorySlug: null, categoryName: null,
      imagePath: image?.storage_path ?? null, imageAlt: image?.alt_text ?? null,
    }];
  });
}

export async function getAllProductSlugs(): Promise<{ slug: string; updatedAt: string }[]> {
  "use cache";
  cacheLife("content");
  cacheTag(TAGS.products);
  const supabase = getPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase.from("products").select("slug, updated_at").eq("status", "published").limit(5000);
  logQueryError("products(slugs)", error);
  return (data ?? []).map((row) => ({ slug: row.slug, updatedAt: row.updated_at }));
}
