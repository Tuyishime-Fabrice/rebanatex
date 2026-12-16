import type { Metadata } from "next";
import { FilterBar } from "@/components/admin/filter-bar";
import { MediaGrid, MediaUploader } from "@/components/admin/media-library";
import { AdminPagination, PageHeader, Panel, ilikeTerm, pageParam, stringParam } from "@/components/admin/ui";
import { requireStaff } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Media" };
const PER_PAGE = 36;
const BUCKETS = [
  { value: "media", label: "General" },
  { value: "product-images", label: "Products" },
  { value: "gallery", label: "Gallery" },
  { value: "team", label: "Team" },
];

export default async function MediaPage({ searchParams }: PageProps<"/admin/media">) {
  await requireStaff("content");
  const params = await searchParams;
  const q = stringParam(params.q);
  const bucket = stringParam(params.bucket);
  const missingAlt = stringParam(params.alt) === "missing" ? "missing" : undefined;
  const page = pageParam(params.page);
  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("media_assets")
    .select("id, bucket, path, file_name, mime_type, size_bytes, width, height, alt_text, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
  if (bucket && BUCKETS.some((item) => item.value === bucket)) query = query.eq("bucket", bucket);
  if (missingAlt) query = query.is("alt_text", null);
  if (q) query = query.or(`file_name.ilike.${ilikeTerm(q)},alt_text.ilike.${ilikeTerm(q)}`);
  const { data, count, error } = await query;

  return (
    <>
      <PageHeader title="Media" description="Every image uploaded through the dashboard. Images are public once used on the website; private application documents are never stored here." />
      <Panel title="Upload" className="mb-6">
        <MediaUploader />
      </Panel>
      <FilterBar
        basePath="/admin/media"
        search={{ value: q, placeholder: "File name or description" }}
        selects={[
          { name: "bucket", label: "Used for", value: bucket, options: BUCKETS },
          { name: "alt", label: "Description", value: missingAlt, options: [{ value: "missing", label: "Missing description" }] },
        ]}
      />
      {error ? <p className="mb-4 text-sm text-danger-700" role="alert">The media library could not be loaded: {error.message}</p> : null}
      <MediaGrid
        items={(data ?? []).map((item) => ({ id: item.id, stored: `${item.bucket}/${item.path}`, fileName: item.file_name, sizeBytes: item.size_bytes, width: item.width, height: item.height, alt: item.alt_text ?? "", bucket: item.bucket, createdAt: item.created_at }))}
        emptyMessage={q || bucket || missingAlt ? "No files match these filters." : "No images have been uploaded yet."}
      />
      <AdminPagination page={page} total={count ?? 0} perPage={PER_PAGE} basePath="/admin/media" query={{ q, bucket, alt: missingAlt }} />
    </>
  );
}
