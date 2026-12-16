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
export function ProductGallery({ images, productName }: { images: GalleryImage[]; productName: string }) {
  const t = useTranslations("products");
  const [active, setActive] = useState(0);
  const usable = images.filter((image) => publicStorageUrl(image.path));

  if (!usable.length) {
    return (
      <div className="fibre-texture aspect-[4/5] w-full" role="img" aria-label={productName} />
    );
  }

  const current = usable[Math.min(active, usable.length - 1)];
  return (
    <section aria-label={t("gallery")}>
      <div className="relative aspect-[4/5] overflow-hidden bg-fibre-200">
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
      </div>
      {usable.length > 1 ? (
        <>
          <p className="sr-only" aria-live="polite">
            {t("imageOf", { index: active + 1, total: usable.length })}
          </p>
          <ul className="mt-3 grid grid-cols-5 gap-2">
            {usable.map((image, index) => (
              <li key={image.id}>
                <button
                  type="button"
                  onClick={() => setActive(index)}
                  aria-label={t("showImage", { index: index + 1 })}
                  aria-pressed={index === active}
                  className={cn(
                    "relative block aspect-square w-full overflow-hidden border-2 transition-colors",
                    index === active ? "border-forest-700" : "border-transparent hover:border-ink-300",
                  )}
                >
                  <Image src={publicStorageUrl(image.path)!} alt="" fill sizes="96px" quality={70} className="object-cover" />
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}
