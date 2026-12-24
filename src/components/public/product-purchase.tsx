"use client";

import { useState } from "react";
import { Check, Minus, Plus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { quoteStore, useQuoteItems } from "@/lib/quote-store";
import type { PriceType } from "@/lib/content/catalog";
import { formatPrice } from "@/lib/utils";

/**
 * Quantity stepper and "Add to bag" from the design's product page. The bag's
 * "Check out" sends an order request to the team; nothing is paid online.
 */
export function ProductPurchase({
  productId,
  productName,
  priceType,
  price,
  currency,
  minQuantity,
}: {
  productId: string;
  productName: string;
  priceType: PriceType;
  price: number | null;
  currency: string;
  minQuantity: number | null;
}) {
  const t = useTranslations("products");
  const locale = useLocale();
  const items = useQuoteItems();
  const inList = items.find((item) => item.productId === productId);
  const min = Math.max(1, minQuantity ?? 1);
  const [quantity, setQuantity] = useState(min);
  const [justAdded, setJustAdded] = useState(false);
  const total = priceType === "fixed" && price !== null ? formatPrice(price * quantity, currency, locale) : null;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-3">
        <div className="inline-flex h-14 shrink-0 items-center rounded-full border border-fibre-300 px-1.5">
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.max(min, value - 1))}
            disabled={quantity <= min}
            className="grid size-11 place-items-center rounded-full hover:bg-forest-900/5 disabled:opacity-40"
            aria-label={t("decrease", { name: productName })}
          >
            <Minus className="size-4" aria-hidden="true" />
          </button>
          <label className="sr-only" htmlFor={`qty-${productId}`}>
            {t("quantity")}
          </label>
          <input
            id={`qty-${productId}`}
            type="number"
            inputMode="numeric"
            min={min}
            max={1_000_000}
            value={quantity}
            onChange={(event) => {
              const value = Number.parseInt(event.target.value, 10);
              setQuantity(Number.isFinite(value) ? Math.min(1_000_000, Math.max(min, value)) : min);
            }}
            className="w-12 [appearance:textfield] bg-transparent text-center font-medium [&::-webkit-inner-spin-button]:appearance-none"
          />
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.min(1_000_000, value + 1))}
            className="grid size-11 place-items-center rounded-full hover:bg-forest-900/5"
            aria-label={t("increase", { name: productName })}
          >
            <Plus className="size-4" aria-hidden="true" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            quoteStore.add(productId, quantity);
            setJustAdded(true);
          }}
          className="inline-flex h-14 min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-forest-900 px-4 text-[0.9375rem] font-medium text-cream transition-colors hover:bg-forest-800"
        >
          {justAdded || inList ? <Check className="size-4 shrink-0 text-sprout" aria-hidden="true" /> : null}
          <span className="min-w-0 truncate">
            {justAdded ? t("updatedInQuote") : inList ? t("updateQuote") : t("addToQuote")}
            {total ? <span className="hidden sm:inline"> · {total}</span> : null}
          </span>
        </button>
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {justAdded ? t("addedAnnouncement", { name: productName, quantity }) : ""}
      </p>
      {justAdded || inList ? (
        <p className="text-sm text-ink-600">
          {t("inQuoteHint")}{" "}
          <Link href="/quote" className="font-medium text-forest-900 underline decoration-sprout decoration-2 underline-offset-4">
            {t("viewQuote")}
          </Link>
        </p>
      ) : null}
    </div>
  );
}
