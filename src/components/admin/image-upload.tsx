"use client";

import { useId, useRef, useState } from "react";
import { ImageUp, Loader2, X } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { registerMediaAsset } from "@/lib/actions/admin/media";
import { IMAGE_MIME_TYPES, MAX_IMAGE_BYTES, publicStorageUrl, type PublicBucket } from "@/lib/storage";
import { formatBytes } from "@/lib/admin/format";

const EXTENSIONS: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };

async function measure(file: File): Promise<{ width: number | null; height: number | null }> {
  try {
    const bitmap = await createImageBitmap(file);
    const size = { width: bitmap.width, height: bitmap.height };
    bitmap.close();
    return size;
  } catch {
    return { width: null, height: null };
  }
}

/** Uploads one image to a public bucket with the editor's own session (storage RLS applies) and records it in the media library. */
export async function uploadImage(file: File, bucket: PublicBucket): Promise<{ storedPath: string; width: number | null; height: number | null } | { error: string }> {
  if (!(IMAGE_MIME_TYPES as readonly string[]).includes(file.type)) return { error: "Use a JPEG, PNG, WebP or AVIF image." };
  if (file.size > MAX_IMAGE_BYTES[bucket]) return { error: `The image must be ${formatBytes(MAX_IMAGE_BYTES[bucket])} or smaller.` };
  const { width, height } = await measure(file);
  const month = new Date().toISOString().slice(0, 7);
  const path = `${month}/${crypto.randomUUID()}.${EXTENSIONS[file.type]}`;
  const supabase = createSupabaseBrowserClient();
  const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type, cacheControl: "31536000", upsert: false });
  if (error) return { error: `Upload failed: ${error.message}` };
  const registered = await registerMediaAsset({ bucket, path, fileName: file.name.slice(0, 255), mimeType: file.type, sizeBytes: file.size, width, height });
  if (!registered.ok) return { error: registered.error };
  return { storedPath: registered.storedPath, width, height };
}

export function ImageUploadField({
  name,
  bucket,
  defaultValue,
  disabled,
  describedBy,
  id,
}: {
  name: string;
  bucket: PublicBucket;
  defaultValue: string | null;
  disabled?: boolean;
  describedBy?: string;
  id?: string;
}) {
  const fallbackId = useId();
  const inputId = id ?? fallbackId;
  const fileRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState<string | null>(defaultValue);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const url = publicStorageUrl(value);

  return (
    <div>
      <input type="hidden" name={name} value={value ?? ""} />
      <div className="flex flex-wrap items-start gap-4">
        <div className="relative flex size-28 shrink-0 items-center justify-center overflow-hidden border border-ink-900/10 bg-fibre-100">
          {url ? (
            // eslint-disable-next-line @next/next/no-img-element -- admin preview of a just-uploaded file
            <img src={url} alt="" className="size-full object-cover" />
          ) : (
            <ImageUp className="size-6 text-ink-400" aria-hidden="true" />
          )}
          {busy ? (
            <span className="absolute inset-0 flex items-center justify-center bg-fibre-50/80">
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
            </span>
          ) : null}
        </div>
        <div className="space-y-2 text-sm">
          <input
            ref={fileRef}
            id={inputId}
            type="file"
            accept={IMAGE_MIME_TYPES.join(",")}
            disabled={disabled || busy}
            aria-describedby={describedBy}
            className="block text-sm file:mr-3 file:rounded-sm file:border-0 file:bg-fibre-200 file:px-3 file:py-1.5 file:font-semibold"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              setBusy(true);
              setError(null);
              const result = await uploadImage(file, bucket);
              setBusy(false);
              if (fileRef.current) fileRef.current.value = "";
              if ("error" in result) setError(result.error);
              else setValue(result.storedPath);
            }}
          />
          <p className="text-xs text-ink-500">JPEG, PNG, WebP or AVIF, up to {formatBytes(MAX_IMAGE_BYTES[bucket])}.</p>
          {value && !disabled ? (
            <button type="button" onClick={() => setValue(null)} className="inline-flex items-center gap-1 text-xs font-semibold text-danger-700">
              <X className="size-3.5" aria-hidden="true" /> Remove image
            </button>
          ) : null}
          {busy ? <p role="status" className="text-xs">Uploading…</p> : null}
          {error ? <p role="alert" className="text-xs text-danger-700">{error}</p> : null}
        </div>
      </div>
    </div>
  );
}
