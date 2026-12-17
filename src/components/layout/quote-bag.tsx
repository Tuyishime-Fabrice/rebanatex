"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { buttonClasses } from "@/components/ui/button";
import { getQuoteProducts } from "@/lib/actions/catalog";
import type { ProductCard } from "@/lib/content/catalog";
import { quoteStore, useQuoteItems } from "@/lib/quote-store";
import { publicStorageUrl } from "@/lib/storage";
import { formatPrice, noopSubscribe } from "@/lib/utils";

/**
 * Header bag button and pop-up (the design's "Cart pop-up"). RE-BANATEX does
 * not sell online, so the bag is the visitor's quotation list: it ends in a
 * quotation request, never a checkout or payment.
 */
export function QuoteBag({ contactEmail, phone }: { contactEmail: string | null; phone: string | null }) {
  const t = useTranslations("quote");
  const tProducts = useTranslations("products");
  const locale = useLocale();
  const items = useQuoteItems();
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const count = hydrated ? items.reduce((sum, item) => sum + (item.quantity ?? 1), 0) : 0;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [fetched, setFetched] = useState<{ key: string; rows: ProductCard[] } | null>(null);
  const idKey = items.map((item) => item.productId).join(",");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open || !idKey) return;
    let cancelled = false;
    const key = `${locale}:${idKey}`;
    getQuoteProducts(idKey.split(","), locale)
      .then((rows) => !cancelled && setFetched({ key, rows }))
      .catch(() => !cancelled && setFetched({ key, rows: [] }));
    return () => {
      cancelled = true;
    };
  }, [open, idKey, locale]);

  const loaded = !idKey || fetched?.key === `${locale}:${idKey}`;
  const rows = useMemo(() => {
    const byId = new Map((fetched?.rows ?? []).map((product) => [product.id, product]));
    return items.flatMap((item) => {
      const product = byId.get(item.productId);
      return product ? [{ item, product }] : [];
    });
  }, [items, fetched]);

  // Indicative total of priced items only; items "on request" are quoted separately.
  const priced = rows.filter(({ product }) => product.priceType !== "on_request" && product.price !== null);
  const currencies = new Set(priced.map(({ product }) => product.currency));
  const total = priced.reduce((sum, { item, product }) => sum + (product.price ?? 0) * (item.quantity ?? 1), 0);
  const hasUnpriced = priced.length < rows.length || priced.some(({ product }) => product.priceType === "from");

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-forest-900 hover:bg-forest-900/5"
        aria-haspopup="dialog"
        aria-label={`${t("listTitle")}: ${t("itemsCount", { count })}`}
      >
        <ShoppingBag className="size-5" aria-hidden="true" />
        <span aria-hidden="true">{count}</span>
      </button>
      <dialog
        ref={dialogRef}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === dialogRef.current) setOpen(false);
          else if (event.target instanceof Element && event.target.closest("a")) setOpen(false);
        }}
        aria-labelledby="quote-bag-title"
        className="m-0 mt-auto max-h-[85dvh] w-full max-w-none rounded-t-xl bg-fibre-50 p-0 text-ink-950 shadow-2xl backdrop:bg-forest-950/40 sm:mt-24 sm:mr-6 sm:ml-auto sm:max-w-[538px] sm:rounded-xl"
      >
        <div className="flex max-h-[85dvh] flex-col p-6 sm:p-10">
          <div className="flex items-center justify-between gap-4">
            <h2 id="quote-bag-title" className="text-[1.375rem] leading-tight">
              {t("listTitle")}
            </h2>
            <button type="button" onClick={() => setOpen(false)} className="grid size-11 place-items-center rounded-full hover:bg-forest-900/5" aria-label={t("close")}>
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>

          {!items.length ? (
            <div className="py-10 text-center">
              <p className="text-ink-600">{t("empty")}</p>
              <Link href="/products" className={buttonClasses("outline", "md", "mt-6")}>
                {t("browse")}
              </Link>
            </div>
          ) : !loaded ? (
            <p className="py-10 text-center text-ink-500" role="status">
              {tProducts("loading")}
            </p>
          ) : (
            <>
              <ul className="mt-6 -mr-2 flex-1 divide-y divide-fibre-200 overflow-y-auto pr-2">
                {rows.map(({ item, product }) => {
                  const src = publicStorageUrl(product.imagePath);
                  const quantity = item.quantity ?? 1;
                  return (
                    <li key={product.id} className="flex gap-4 py-4">
                      <div className="relative size-20 shrink-0 overflow-hidden rounded-sm bg-fibre-100">
                        {src ? <Image src={src} alt="" fill sizes="80px" className="object-cover" /> : <span className="fibre-texture absolute inset-0" />}
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-3">
                          <Link href={`/products/${product.slug}`} className="font-medium text-forest-900 hover:underline">
                            {product.name}
                          </Link>
                          <span className="shrink-0 text-sm font-medium">
                            {product.priceType === "on_request" || product.price === null
                              ? tProducts("price.on_request")
                              : formatPrice(product.price * quantity, product.currency, locale)}
                          </span>
                        </div>
                        <div className="mt-auto flex items-center justify-between pt-2">
                          <div className="inline-flex items-center rounded-full border border-fibre-300">
                            <button
                              type="button"
                              className="grid size-9 place-items-center rounded-full hover:bg-forest-900/5 disabled:opacity-40"
                              onClick={() => quoteStore.update(product.id, { quantity: Math.max(1, quantity - 1) })}
                              disabled={quantity <= 1}
                              aria-label={tProducts("decrease", { name: product.name })}
                            >
                              <Minus className="size-3.5" aria-hidden="true" />
                            </button>
                            <span className="min-w-7 text-center text-sm font-medium" aria-live="polite">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              className="grid size-9 place-items-center rounded-full hover:bg-forest-900/5"
                              onClick={() => quoteStore.update(product.id, { quantity: Math.min(1_000_000, quantity + 1) })}
                              aria-label={tProducts("increase", { name: product.name })}
                            >
                              <Plus className="size-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => quoteStore.remove(product.id)}
                            className="inline-flex items-center gap-1 text-sm text-ink-500 hover:text-danger-700"
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                            {tProducts("removeFromQuote")}
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
              {priced.length && currencies.size === 1 ? (
                <div className="mt-2 border-t border-fibre-200 pt-4">
                  <p className="flex items-center justify-between text-base font-medium">
                    <span>{t("estimate")}</span>
                    <span>{formatPrice(total, [...currencies][0], locale)}</span>
                  </p>
                  {hasUnpriced ? <p className="mt-1 text-xs text-ink-500">{t("estimateNote")}</p> : null}
                </div>
              ) : null}
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <Link href="/quote" className={buttonClasses("outline", "md")}>
                  {t("viewList")}
                </Link>
                <Link href="/quote#quote-form" className={buttonClasses("primary", "md")}>
                  {t("request")}
                </Link>
              </div>
            </>
          )}
          {contactEmail || phone ? (
            <p className="mt-5 text-center text-[0.8125rem] text-ink-500">
              {t("questions")}{" "}
              {contactEmail ? (
                <a href={`mailto:${contactEmail}`} className="text-forest-900 hover:underline">
                  {contactEmail}
                </a>
              ) : null}
              {contactEmail && phone ? " · " : null}
              {phone ? (
                <a href={`tel:${phone.replace(/\s/g, "")}`} className="text-forest-900 hover:underline">
                  {phone}
                </a>
              ) : null}
            </p>
          ) : null}
        </div>
      </dialog>
    </>
  );
}
