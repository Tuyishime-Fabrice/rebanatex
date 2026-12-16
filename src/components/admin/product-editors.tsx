"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Plus, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form-controls";
import { addProductImage, removeProductImage, saveProductSpecs, setPrimaryProductImage, updateProductImage } from "@/lib/actions/admin/products";
import type { ActionResult } from "@/lib/admin/result";
import { publicStorageUrl } from "@/lib/storage";
import { uploadImage } from "./image-upload";
import { ActionButton } from "./action-button";
import type { FormLanguage } from "./collection-form";
import { cn } from "@/lib/utils";

interface ImageRow {
  id: string;
  path: string;
  alt: string;
  isPrimary: boolean;
  sortOrder: number;
}

export function ProductImagesManager({ productId, images }: { productId: string; images: ImageRow[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [alts, setAlts] = useState<Record<string, string>>(Object.fromEntries(images.map((image) => [image.id, image.alt])));

  const run = (fn: () => Promise<ActionResult>, success?: string) =>
    startTransition(async () => {
      const result = await fn();
      if (!result.ok) toast.error(result.error);
      else {
        if (success) toast.success(success);
        router.refresh();
      }
    });

  const move = (index: number, delta: number) => {
    const target = images[index + delta];
    const current = images[index];
    if (!target) return;
    run(async () => {
      const first = await updateProductImage({ id: current.id, altText: alts[current.id] ?? "", sortOrder: target.sortOrder === current.sortOrder ? index + delta : target.sortOrder });
      if (!first.ok) return first;
      return updateProductImage({ id: target.id, altText: alts[target.id] ?? "", sortOrder: target.sortOrder === current.sortOrder ? index : current.sortOrder });
    });
  };

  return (
    <div className="space-y-5">
      {images.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((image, index) => (
            <li key={image.id} className={cn("border bg-white p-3", image.isPrimary ? "border-forest-700" : "border-ink-900/10")}>
              <div className="relative aspect-square overflow-hidden bg-fibre-100">
                {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
                <img src={publicStorageUrl(image.path) ?? ""} alt="" className="size-full object-cover" />
                {image.isPrimary ? <span className="absolute top-2 left-2 rounded-xs bg-forest-800 px-2 py-0.5 text-xs font-semibold text-fibre-50">Main image</span> : null}
              </div>
              <label className="mt-3 block text-xs font-semibold">
                Image description (alt text)
                <Input
                  className="mt-1 h-9 text-sm"
                  value={alts[image.id] ?? ""}
                  maxLength={200}
                  onChange={(event) => setAlts((prev) => ({ ...prev, [image.id]: event.target.value }))}
                  onBlur={() => {
                    if ((alts[image.id] ?? "") !== image.alt) run(() => updateProductImage({ id: image.id, altText: alts[image.id] ?? "", sortOrder: image.sortOrder }), "Alt text saved");
                  }}
                />
              </label>
              <div className="mt-3 flex flex-wrap gap-1">
                {!image.isPrimary ? (
                  <Button type="button" size="sm" variant="ghost" disabled={pending} onClick={() => run(() => setPrimaryProductImage(image.id), "Main image updated")}>
                    <Star className="size-4" aria-hidden="true" /> Make main
                  </Button>
                ) : null}
                <Button type="button" size="sm" variant="ghost" disabled={pending || index === 0} onClick={() => move(index, -1)}>
                  <ArrowUp className="size-4" aria-hidden="true" />
                  <span className="sr-only">Move earlier</span>
                </Button>
                <Button type="button" size="sm" variant="ghost" disabled={pending || index === images.length - 1} onClick={() => move(index, 1)}>
                  <ArrowDown className="size-4" aria-hidden="true" />
                  <span className="sr-only">Move later</span>
                </Button>
                <ActionButton
                  action={() => removeProductImage(image.id)}
                  variant="ghost"
                  className="text-danger-700"
                  successMessage="Image removed"
                  confirm={{ title: "Remove this image from the product?", body: "The file stays in the media library and can be deleted there.", confirmLabel: "Remove", danger: true }}
                >
                  <Trash2 className="size-4" aria-hidden="true" /> Remove
                </ActionButton>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-ink-600">No images yet. Products without images show a neutral texture on the website.</p>
      )}
      <label className="block text-sm">
        <span className="mb-1 block font-semibold">Add images</span>
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif"
          disabled={uploading}
          className="block text-sm file:mr-3 file:rounded-sm file:border-0 file:bg-fibre-200 file:px-3 file:py-1.5 file:font-semibold"
          onChange={async (event) => {
            const files = Array.from(event.target.files ?? []);
            event.target.value = "";
            if (!files.length) return;
            setUploading(true);
            let added = 0;
            for (const file of files) {
              const result = await uploadImage(file, "product-images");
              if ("error" in result) {
                toast.error(`${file.name}: ${result.error}`);
                continue;
              }
              const saved = await addProductImage({ productId, storedPath: result.storedPath, width: result.width, height: result.height });
              if (!saved.ok) toast.error(`${file.name}: ${saved.error}`);
              else added += 1;
            }
            setUploading(false);
            if (added) {
              toast.success(`${added} image${added > 1 ? "s" : ""} added. Add a description to each.`);
              router.refresh();
            }
          }}
        />
        <span className="mt-1 block text-xs text-ink-500">{uploading ? "Uploading…" : "JPEG, PNG, WebP or AVIF, up to 10 MB each. Square or portrait (4:5) photos work best."}</span>
      </label>
    </div>
  );
}

type SpecRow = Record<string, { label: string; value: string }>;

export function ProductSpecsEditor({ productId, languages, initial }: { productId: string; languages: FormLanguage[]; initial: SpecRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState<SpecRow[]>(initial);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const defaultLocale = languages.find((language) => language.isDefault)?.code ?? "en";

  const update = (index: number, locale: string, key: "label" | "value", value: string) =>
    setRows((prev) => prev.map((row, i) => (i === index ? { ...row, [locale]: { label: row[locale]?.label ?? "", value: row[locale]?.value ?? "", [key]: value } } : row)));

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-600">For example “Width — 140 cm” or “Weight — 250 g/m²”. Translations are optional.</p>
      {rows.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[36rem] text-sm">
            <thead className="text-left text-xs text-ink-500">
              <tr>
                <th className="py-2 pr-2">#</th>
                {languages.map((language) => (
                  <th key={language.code} className="py-2 pr-2">
                    {language.name} {language.isDefault ? "(required)" : ""}
                  </th>
                ))}
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={index} className="border-t border-ink-900/8 align-top">
                  <td className="py-2 pr-2 text-ink-500">{index + 1}</td>
                  {languages.map((language) => (
                    <td key={language.code} className="space-y-1 py-2 pr-2" lang={language.code}>
                      <Input aria-label={`Row ${index + 1} label (${language.name})`} placeholder="Label" className="h-9 text-sm" value={row[language.code]?.label ?? ""} maxLength={80} onChange={(event) => update(index, language.code, "label", event.target.value)} />
                      <Input aria-label={`Row ${index + 1} value (${language.name})`} placeholder="Value" className="h-9 text-sm" value={row[language.code]?.value ?? ""} maxLength={300} onChange={(event) => update(index, language.code, "value", event.target.value)} />
                    </td>
                  ))}
                  <td className="py-2">
                    <Button type="button" variant="ghost" size="sm" onClick={() => setRows((prev) => prev.filter((_, i) => i !== index))}>
                      <Trash2 className="size-4" aria-hidden="true" />
                      <span className="sr-only">Remove row {index + 1}</span>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {error ? <p role="alert" className="text-sm text-danger-700">{error}</p> : null}
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => setRows((prev) => [...prev, {}])} disabled={rows.length >= 40}>
          <Plus className="size-4" aria-hidden="true" /> Add row
        </Button>
        <Button
          type="button"
          size="sm"
          loading={pending}
          onClick={() =>
            startTransition(async () => {
              setError(null);
              const result = await saveProductSpecs({ productId, defaultLocale, specs: rows });
              if (!result.ok) {
                setError(result.error);
                toast.error(result.error);
                return;
              }
              toast.success("Specifications saved");
              router.refresh();
            })
          }
        >
          Save specifications
        </Button>
      </div>
    </div>
  );
}
