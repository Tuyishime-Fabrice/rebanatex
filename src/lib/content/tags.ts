/**
 * Cache tags for content read from Supabase. Public reads are cached
 * ('use cache') and tagged; dashboard mutations call updateTag() with the
 * matching tag so visitors see published changes immediately. Content kept in
 * code (src/content) changes with a deployment instead.
 */
export const TAGS = {
  products: "content:products",
  categories: "content:categories",
  gallery: "content:gallery",
  posts: "content:posts",
  jobs: "content:jobs",
} as const;

export type ContentTag = (typeof TAGS)[keyof typeof TAGS];
