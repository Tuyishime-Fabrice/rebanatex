import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getPublicClient } from "@/lib/supabase/public";
import { TAGS } from "./tags";
import { localesFor, logQueryError, pickTranslation } from "./translate";

export const POSTS_PER_PAGE = 9;

export interface PostSummary {
  id: string;
  slug: string;
  coverImagePath: string | null;
  coverImageAlt: string | null;
  publishedAt: string;
  title: string;
  excerpt: string | null;
}

export interface Post extends PostSummary {
  body: string;
  metaTitle: string | null;
  metaDescription: string | null;
  updatedAt: string;
}

export async function listPosts(locale: string, page = 1, limit = POSTS_PER_PAGE): Promise<{ items: PostSummary[]; total: number }> {
  "use cache";
  cacheLife("content");
  cacheTag(TAGS.posts);
  const supabase = getPublicClient();
  if (!supabase) return { items: [], total: 0 };
  const from = (Math.max(1, page) - 1) * limit;
  const { data, error, count } = await supabase
    .from("posts")
    .select("id, slug, cover_image_path, published_at, post_translations(locale, title, excerpt, cover_image_alt)", { count: "exact" })
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .in("post_translations.locale", localesFor(locale))
    .order("published_at", { ascending: false })
    .range(from, from + limit - 1);
  logQueryError("posts", error);
  const items = (data ?? []).flatMap((row) => {
    const tr = pickTranslation(row.post_translations, locale);
    return tr && row.published_at
      ? [{ id: row.id, slug: row.slug, coverImagePath: row.cover_image_path, coverImageAlt: tr.cover_image_alt, publishedAt: row.published_at, title: tr.title, excerpt: tr.excerpt }]
      : [];
  });
  return { items, total: count ?? items.length };
}

export async function getPost(slug: string, locale: string): Promise<Post | null> {
  "use cache";
  cacheLife("content");
  cacheTag(TAGS.posts, `${TAGS.posts}:${slug}`);
  const supabase = getPublicClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("posts")
    .select("id, slug, cover_image_path, published_at, updated_at, post_translations(locale, title, excerpt, body, cover_image_alt, meta_title, meta_description)")
    .eq("slug", slug)
    .eq("status", "published")
    .in("post_translations.locale", localesFor(locale))
    .maybeSingle();
  logQueryError(`post(${slug})`, error);
  const tr = pickTranslation(data?.post_translations, locale);
  if (!data || !tr || !data.published_at) return null;
  return {
    id: data.id,
    slug: data.slug,
    coverImagePath: data.cover_image_path,
    coverImageAlt: tr.cover_image_alt,
    publishedAt: data.published_at,
    updatedAt: data.updated_at,
    title: tr.title,
    excerpt: tr.excerpt,
    body: tr.body,
    metaTitle: tr.meta_title,
    metaDescription: tr.meta_description,
  };
}

export async function getAllPostSlugs(): Promise<{ slug: string; updatedAt: string }[]> {
  "use cache";
  cacheLife("content");
  cacheTag(TAGS.posts);
  const supabase = getPublicClient();
  if (!supabase) return [];
  const { data } = await supabase.from("posts").select("slug, updated_at").eq("status", "published").limit(5000);
  return (data ?? []).map((row) => ({ slug: row.slug, updatedAt: row.updated_at }));
}
