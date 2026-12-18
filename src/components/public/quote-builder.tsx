"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { formatPrice, noopSubscribe } from "@/lib/utils";
import { useLocale, useTranslations } from "next-intl";
import { Trash2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { FormSuccess } from "@/components/forms/form-kit";
import { buttonClasses } from "@/components/ui/button";
import { ContentImage } from "@/components/ui/content-image";
import { Input } from "@/components/ui/form-controls";
import { getQuoteProducts } from "@/lib/actions/catalog";
import type { ProductCard } from "@/lib/content/catalog";
import { quoteStore, useQuoteItems } from "@/lib/quote-store";

/** The visitor's cart plus the check-out form, which sends an order request (no payment). */
export function QuoteBuilder() {
  const t = useTranslations("quote");
  const tProducts = useTranslations("products");
  const tCommon = useTranslations("common");
  const tForms = useTranslations("forms");
  const locale = useLocale();
  const items = useQuoteItems();
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [fetched, setFetched] = useState<{ key: string; rows: ProductCard[] } | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const idKey = items.map((item) => item.productId).join(",");

  useEffect(() => {
    if (!idKey) return;
    let cancelled = false;
    const key = `${locale}:${idKey}`;
    getQuoteProducts(idKey.split(","), locale)
      .then((rows) => {
        if (!cancelled) setFetched({ key, rows });
      })
      .catch(() => {
        if (!cancelled) setFetched({ key, rows: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [idKey, locale]);
  // null while loading: before hydration (the list lives in localStorage) or while products are fetched.
  const products = useMemo<ProductCard[] | null>(
    () => (!hydrated ? null : !idKey ? [] : fetched?.key === `${locale}:${idKey}` ? fetched.rows : null),
    [hydrated, idKey, fetched, locale],
  );

  // Only products that are still published can be quoted.
  const available = useMemo(() => {
    const byId = new Map((products ?? []).map((product) => [product.id, product]));
    return items.flatMap((item) => {
      const product = byId.get(item.productId);
      return product ? [{ item, product }] : [];
    });
  }, [items, products]);

  const priced = available.filter(({ product }) => product.priceType !== "on_request" && product.price !== null);
  const currencies = new Set(priced.map(({ product }) => product.currency));
  const subtotal = priced.reduce((sum, { item, product }) => sum + (product.price ?? 0) * (item.quantity ?? 1), 0);

  if (reference) {
    return <FormSuccess message={tForms("orderSuccess", { reference })} />;
  }

  if (products === null) {
    return <p className="text-ink-600" role="status">{tCommon("loading")}</p>;
  }

  if (!available.length) {
    return (
      <div className="rounded-md border border-dashed border-fibre-300 p-10 text-center">
        <p className="font-display text-[1.375rem] font-medium">{t("empty")}</p>
        <p className="mt-2 text-ink-600">{t("emptyHint")}</p>
        <Link href="/products" className={buttonClasses("primary", "md", "mt-6")}>
          {t("browse")}
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <section className="lg:col-span-5" aria-labelledby="quote-list-heading">
        <h2 id="quote-list-heading" className="text-base font-medium">
          {t("listTitle")} <span className="text-base font-normal text-ink-500">({t("itemsCount", { count: available.length })})</span>
        </h2>
        <ul className="mt-2.5 divide-y divide-fibre-200 border-y border-fibre-200">
          {available.map(({ item, product }) => (
            <li key={product.id} className="grid grid-cols-[6rem_1fr] gap-5 py-6 sm:grid-cols-[130px_1fr] sm:gap-8">
              <ContentImage path={product.imagePath} alt={product.imageAlt ?? product.name} sizes="130px" ratio="aspect-square" />
              <div className="min-w-0 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <Link href={`/products/${product.slug}`} className="title-case font-display text-[1.375rem] leading-tight font-medium hover:underline">
                    {product.name}
                  </Link>
                  <button
                    type="button"
                    onClick={() => quoteStore.remove(product.id)}
                    className="inline-flex items-center gap-1 text-sm text-ink-600 hover:text-danger-700"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    {tProducts("removeFromQuote")}
                    <span className="sr-only">{product.name}</span>
                  </button>
                </div>
                <p className="text-ink-500">
                  {product.priceType === "on_request" || product.price === null
                    ? tProducts("price.on_request")
                    : formatPrice(product.price * (item.quantity ?? 1), product.currency, locale)}
                </p>
                <div className="grid gap-3 sm:grid-cols-[7rem_1fr]">
                  <label className="text-sm">
                    <span className="mb-1 block font-medium">{t("quantity")}</span>
                    <Input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={1000000}
                      value={item.quantity ?? ""}
                      onChange={(event) => {
                        const value = Number.parseInt(event.target.value, 10);
                        quoteStore.update(product.id, { quantity: Number.isFinite(value) && value > 0 ? Math.min(value, 1000000) : undefined });
                      }}
                    />
                  </label>
                  <label className="text-sm">
                    <span className="mb-1 block font-medium">{t("notes")}</span>
                    <Input
                      maxLength={500}
                      value={item.notes ?? ""}
                      onChange={(event) => quoteStore.update(product.id, { notes: event.target.value.slice(0, 500) || undefined })}
                    />
                  </label>
                </div>
              </div>
            </li>
          ))}
        </ul>
        {priced.length && currencies.size === 1 ? (
          <div className="mt-6">
            <p className="flex items-center justify-between gap-4">
              <span className="text-sm font-medium">{t("estimate")}</span>
              <span className="text-ink-500">{formatPrice(subtotal, [...currencies][0], locale)}</span>
            </p>
            {priced.length < available.length || priced.some(({ product }) => product.priceType === "from") ? (
              <p className="mt-1 text-xs text-ink-500">{t("estimateNote")}</p>
            ) : null}
          </div>
        ) : null}
      </section>
      <section id="quote-form" className="form-underline scroll-mt-28 rounded-lg bg-[#dfe3d3] p-6 sm:p-10 lg:col-span-7 lg:p-[52px]" aria-labelledby="quote-form-heading">
        <h2 id="quote-form-heading" className="heading-3 title-case">
          {t("formTitle")}
        </h2>
        <p className="mt-3 mb-8 text-base leading-[1.6] text-ink-600">{t("checkoutNote")}</p>
        <InquiryForm
          variant="quotation"
          items={available.map(({ item }) => ({ productId: item.productId, quantity: item.quantity, notes: item.notes }))}
          sourcePath="/quote"
          submitLabel={tForms("submitQuote")}
          onSuccess={(ref) => {
            setReference(ref);
            quoteStore.clear();
          }}
        />
      </section>
    </div>
  );
}
