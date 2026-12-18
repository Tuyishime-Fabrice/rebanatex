export const STORAGE_BUCKETS = {
  products: "product-images",
  gallery: "gallery",
  team: "team",
  media: "media",
  applications: "job-applications",
} as const;

export type PublicBucket = Exclude<(typeof STORAGE_BUCKETS)[keyof typeof STORAGE_BUCKETS], "job-applications">;

export const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;
export const DOCUMENT_MIME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
] as const;

export const MAX_IMAGE_BYTES: Record<PublicBucket, number> = {
  "product-images": 10 * 1024 * 1024,
  gallery: 15 * 1024 * 1024,
  team: 5 * 1024 * 1024,
  media: 15 * 1024 * 1024,
};
export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;

/**
 * Stored paths look like "product-images/<uuid>.webp" (bucket + object key).
 * Returns the public URL for images in public buckets. Paths starting with
 * "/images/" are images bundled with the site and are returned unchanged.
 */
export function publicStorageUrl(storedPath: string | null | undefined): string | null {
  if (!storedPath) return null;
  if (/^https?:\/\//.test(storedPath)) return storedPath;
  // Images bundled with the site (public/images) are served as they are.
  if (storedPath.startsWith("/images/")) return storedPath;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  const clean = storedPath.replace(/^\/+/, "");
  if (clean.startsWith("job-applications/")) return null;
  return `${base.replace(/\/$/, "")}/storage/v1/object/public/${clean.split("/").map(encodeURIComponent).join("/")}`;
}

export function splitStoredPath(storedPath: string): { bucket: string; objectPath: string } {
  const [bucket, ...rest] = storedPath.replace(/^\/+/, "").split("/");
  return { bucket, objectPath: rest.join("/") };
}
