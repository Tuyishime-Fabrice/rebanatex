"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Copy, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form-controls";
import { deleteMediaAsset, updateMediaAlt } from "@/lib/actions/admin/media";
import { formatBytes, formatDay } from "@/lib/admin/format";
import { publicStorageUrl, type PublicBucket } from "@/lib/storage";
import { uploadImage } from "./image-upload";
import { ActionButton } from "./action-button";

interface MediaItem {
  id: string;
  stored: string;
  fileName: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  alt: string;
  bucket: string;
  createdAt: string;
}

export function MediaUploader() {
  const router = useRouter();
  const [bucket, setBucket] = useState<PublicBucket>("media");
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex flex-wrap items-end gap-4">
      <label className="text-sm">
        <span className="mb-1 block font-semibold">Used for</span>
        <Select value={bucket} onChange={(event) => setBucket(event.target.value as PublicBucket)} className="h-10 w-48">
          <option value="media">General (news and other images)</option>
          <option value="product-images">Products</option>
          <option value="gallery">Gallery</option>
          <option value="team">Team photos</option>
        </Select>
      </label>
      <label className="text-sm">
        <span className="mb-1 block font-semibold">Images</span>
        <input
          type="file"
          multiple
          disabled={busy}
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="block text-sm file:mr-3 file:rounded-sm file:border-0 file:bg-fibre-200 file:px-3 file:py-1.5 file:font-semibold"
          onChange={async (event) => {
            const files = Array.from(event.target.files ?? []);
            event.target.value = "";
            if (!files.length) return;
            setBusy(true);
            let done = 0;
            for (const file of files) {
              const result = await uploadImage(file, bucket);
              if ("error" in result) toast.error(`${file.name}: ${result.error}`);
              else done += 1;
            }
            setBusy(false);
            if (done) {
              toast.success(`${done} image${done > 1 ? "s" : ""} uploaded`);
              router.refresh();
            }
          }}
        />
      </label>
      <p className="text-xs text-ink-500" role="status">{busy ? "Uploading…" : "Images can also be uploaded directly from each content form."}</p>
    </div>
  );
}

export function MediaGrid({ items, emptyMessage }: { items: MediaItem[]; emptyMessage: string }) {
  if (!items.length) return <p className="border border-dashed border-ink-900/15 bg-white p-8 text-center text-sm text-ink-600">{emptyMessage}</p>;
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((item) => (
        <MediaCard key={item.id} item={item} />
      ))}
    </ul>
  );
}

function MediaCard({ item }: { item: MediaItem }) {
  const [alt, setAlt] = useState(item.alt);
  const [, startTransition] = useTransition();
  const url = publicStorageUrl(item.stored) ?? "";
  return (
    <li className="flex flex-col border border-ink-900/10 bg-white">
      <a href={url} target="_blank" rel="noreferrer" className="block aspect-[4/3] overflow-hidden bg-fibre-100">
        {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
        <img src={url} alt="" loading="lazy" className="size-full object-cover" />
        <span className="sr-only">Open {item.fileName} in a new tab</span>
      </a>
      <div className="flex flex-1 flex-col gap-2 p-3 text-sm">
        <p className="truncate font-medium" title={item.fileName}>{item.fileName}</p>
        <p className="text-xs text-ink-500">
          {formatBytes(item.sizeBytes)}
          {item.width && item.height ? ` · ${item.width}×${item.height}` : ""} · {formatDay(item.createdAt)}
        </p>
        <label className="text-xs font-semibold">
          Description (alt text)
          <Input
            className="mt-1 h-9 text-sm"
            value={alt}
            maxLength={200}
            placeholder="Describe what the image shows"
            onChange={(event) => setAlt(event.target.value)}
            onBlur={() => {
              if (alt === item.alt) return;
              startTransition(async () => {
                const result = await updateMediaAlt({ id: item.id, altText: alt });
                if (!result.ok) toast.error(result.error);
                else toast.success("Description saved");
              });
            }}
          />
        </label>
        <div className="mt-auto flex gap-1 pt-1">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(url);
                toast.success("Image address copied");
              } catch {
                toast.error("Copying is not allowed in this browser.");
              }
            }}
          >
            <Copy className="size-4" aria-hidden="true" /> Copy link
          </Button>
          <ActionButton
            action={() => deleteMediaAsset(item.id)}
            variant="ghost"
            className="ml-auto text-danger-700"
            successMessage="Image deleted"
            confirm={{ title: "Delete this image?", body: `“${item.fileName}” will be permanently deleted. Images still used on the website cannot be deleted.`, confirmLabel: "Delete", danger: true }}
          >
            <Trash2 className="size-4" aria-hidden="true" /> Delete
          </ActionButton>
        </div>
      </div>
    </li>
  );
}
