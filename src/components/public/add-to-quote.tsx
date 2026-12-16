"use client";

import { Check, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { quoteStore, useQuoteItems } from "@/lib/quote-store";
import { buttonClasses, type ButtonSize, type ButtonVariant } from "@/components/ui/button";

export function AddToQuoteButton({ productId, variant = "outline", size = "md", className }: { productId: string; variant?: ButtonVariant; size?: ButtonSize; className?: string }) {
  const t = useTranslations("products");
  const items = useQuoteItems();
  const added = items.some((item) => item.productId === productId);
  return (
    <button
      type="button"
      aria-pressed={added}
      onClick={() => (added ? quoteStore.remove(productId) : quoteStore.add(productId))}
      className={buttonClasses(variant, size, className)}
    >
      {added ? <Check className="size-4" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
      {added ? t("inQuote") : t("addToQuote")}
    </button>
  );
}
