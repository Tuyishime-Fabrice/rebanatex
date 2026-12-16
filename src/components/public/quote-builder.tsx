"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { noopSubscribe } from "@/lib/utils";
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

/** The visitor's quotation list plus the quotation request form. */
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

  if (reference) {
    return <FormSuccess message={tForms("inquirySuccess", { reference })} />;
  }

  if (products === null) {
    return <p className="text-ink-600" role="status">{tCommon("loading")}</p>;
  }

  if (!available.length) {
    return (
      <div className="border border-dashed border-ink-300 p-10 text-center">
        <p className="text-xl font-semibold">{t("empty")}</p>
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
        <h2 id="quote-list-heading" className="text-2xl">
          {t("listTitle")} <span className="text-base font-normal text-ink-500">({t("itemsCount", { count: available.length })})</span>
        </h2>
        <ul className="mt-6 divide-y divide-ink-900/10 border-y border-ink-900/10">
          {available.map(({ item, product }) => (
            <li key={product.id} className="grid grid-cols-[5rem_1fr] gap-4 py-5">
              <ContentImage path={product.imagePath} alt={product.imageAlt ?? product.name} sizes="80px" ratio="aspect-square" />
              <div className="min-w-0 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <Link href={`/products/${product.slug}`} className="font-semibold hover:underline">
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
                <div className="grid gap-3 sm:grid-cols-[7rem_1fr]">
                  <label className="text-sm">
                    <span className="mb-1 block font-semibold">{t("quantity")}</span>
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
                    <span className="mb-1 block font-semibold">{t("notes")}</span>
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
      </section>
      <section className="lg:col-span-7" aria-labelledby="quote-form-heading">
        <h2 id="quote-form-heading" className="mb-6 text-2xl">
          {t("formTitle")}
        </h2>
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
