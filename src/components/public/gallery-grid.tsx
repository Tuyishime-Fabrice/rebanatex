"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { publicStorageUrl } from "@/lib/storage";

interface Item {
  id: string;
  imagePath: string;
  altText: string;
  caption: string | null;
}

/** Image grid with an accessible modal viewer (native <dialog>, arrow-key navigation). */
export function GalleryGrid({ items }: { items: Item[] }) {
  const t = useTranslations("gallery");
  const tCommon = useTranslations("common");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const usable = items.filter((item) => publicStorageUrl(item.imagePath));

  const open = (next: number) => {
    setIndex(next);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();
  const step = useCallback(
    (delta: number) => setIndex((current) => (current === null ? current : (current + delta + usable.length) % usable.length)),
    [usable.length],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    const onClose = () => setIndex(null);
    dialog.addEventListener("keydown", onKey);
    dialog.addEventListener("close", onClose);
    return () => {
      dialog.removeEventListener("keydown", onKey);
      dialog.removeEventListener("close", onClose);
    };
  }, [step]);

  const current = index === null ? null : usable[index];

  return (
    <>
      <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {usable.map((item, i) => (
          <li key={item.id} className="mb-4 break-inside-avoid">
            <figure>
              <button type="button" onClick={() => open(i)} className="group relative block w-full overflow-hidden bg-fibre-200" aria-label={t("openImage", { alt: item.altText })}>
                <Image
                  src={publicStorageUrl(item.imagePath)!}
                  alt={item.altText}
                  width={800}
                  height={600}
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  quality={80}
                  className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                />
              </button>
              {item.caption ? <figcaption className="mt-2 text-sm text-ink-600">{item.caption}</figcaption> : null}
            </figure>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={t("lightbox")}
        className="m-auto h-dvh max-h-none w-screen max-w-none bg-ink-950/95 p-0 text-fibre-50 backdrop:bg-ink-950/80"
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        {current ? (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between p-4">
              <p className="text-sm" aria-live="polite">
                {(index ?? 0) + 1} / {usable.length}
              </p>
              <button type="button" onClick={close} className="flex size-11 items-center justify-center rounded-full hover:bg-white/10" autoFocus>
                <X className="size-6" aria-hidden="true" />
                <span className="sr-only">{tCommon("close")}</span>
              </button>
            </div>
            <figure className="relative flex min-h-0 flex-1 flex-col items-center justify-center px-4 pb-6 sm:px-20">
              <div className="relative h-full w-full">
                <Image src={publicStorageUrl(current.imagePath)!} alt={current.altText} fill sizes="100vw" quality={90} className="object-contain" />
              </div>
              {current.caption ? <figcaption className="mt-4 max-w-2xl text-center text-sm text-fibre-200">{current.caption}</figcaption> : null}
            </figure>
            {usable.length > 1 ? (
              <>
                <button type="button" onClick={() => step(-1)} className="absolute top-1/2 left-3 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 hover:bg-white/20">
                  <ChevronLeft className="size-6" aria-hidden="true" />
                  <span className="sr-only">{t("previousImage")}</span>
                </button>
                <button type="button" onClick={() => step(1)} className="absolute top-1/2 right-3 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 hover:bg-white/20">
                  <ChevronRight className="size-6" aria-hidden="true" />
                  <span className="sr-only">{t("nextImage")}</span>
                </button>
              </>
            ) : null}
          </div>
        ) : null}
      </dialog>
    </>
  );
}
