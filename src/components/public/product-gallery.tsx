"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { publicStorageUrl } from "@/lib/storage";
import { cn } from "@/lib/utils";

interface GalleryImage {
  id: string;
  path: string;
  alt: string | null;
}

/** Product image viewer: main image plus accessible thumbnail buttons. */
export function ProductGallery({ images, productName, label }: { images: GalleryImage[]; productName: string; label?: string | null }) {
  const t = useTranslations("products");
  const [active, setActive] = useState(0);
  const usable = images.filter((image) => publicStorageUrl(image.path));

  if (!usable.length) {
    return (
      <div className="fibre-texture aspect-square w-full rounded-lg" role="img" aria-label={productName} />
    );
  }

  const current = usable[Math.min(active, usable.length - 1)];
  return (
    <section aria-label={t("gallery")}>
      <div className="relative aspect-square overflow-hidden rounded-lg bg-fibre-100">
        <Image
          key={current.id}
          src={publicStorageUrl(current.path)!}
          alt={current.alt ?? productName}
          fill
          priority
          quality={90}
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
        {label ? <span className="absolute top-4 left-4 rounded-full bg-fibre-50 px-3 py-1.5 text-xs font-medium text-forest-900">{label}</span> : null}
      </div>
      {usable.length > 1 ? (
        <>
          <p className="sr-only" aria-live="polite">
            {t("imageOf", { index: active + 1, total: usable.length })}
          </p>
          <ul className="mt-3 grid grid-cols-4 gap-3">
            {usable.map((image, index) => (
              <li key={image.id}>
                <button
                  type="button"
                  onClick={() => setActive(index)}
                  aria-label={t("showImage", { index: index + 1 })}
                  aria-pressed={index === active}
                  className={cn(
                    "relative block aspect-square w-full overflow-hidden rounded-[14px] border-2 bg-fibre-100 transition-colors",
                    index === active ? "border-forest-900" : "border-transparent",
                  )}
                >
                  <Image src={publicStorageUrl(image.path)!} alt="" fill sizes="150px" quality={70} className="object-cover" />
                  {index !== active ? <span className="absolute inset-0 bg-black/30 transition-opacity hover:opacity-50" aria-hidden="true" /> : null}
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}
