"use client";

import { ClipboardList } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useQuoteItems } from "@/lib/quote-store";

export function QuoteIndicator() {
  const t = useTranslations();
  const items = useQuoteItems();
  return (
    <Link
      href="/quote"
      className="relative inline-flex size-11 items-center justify-center rounded-sm text-ink-800 hover:bg-ink-900/5"
      aria-label={`${t("quote.listTitle")}: ${t("quote.itemsCount", { count: items.length })}`}
    >
      <ClipboardList className="size-5" aria-hidden="true" />
      {items.length > 0 ? (
        <span className="absolute top-1.5 right-1.5 grid min-w-4.5 place-items-center rounded-full bg-forest-800 px-1 text-[0.6875rem] leading-4.5 font-bold text-fibre-50">
          {items.length}
        </span>
      ) : null}
    </Link>
  );
}
