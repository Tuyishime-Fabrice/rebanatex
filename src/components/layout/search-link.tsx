"use client";

import { Search } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { allLocales } from "@/i18n/config";
import { PRODUCT_SEARCH_HASH, focusProductSearch } from "@/components/public/product-search-focus";

/**
 * Header search button: opens the shop at its search box. Already on the
 * shop, it scrolls to the box and focuses it without reloading.
 */
/** True when the browser is on the shop page, in any language (e.g. /products or /fr/products). */
function onShopPage(): boolean {
  const segments = window.location.pathname.split("/").filter(Boolean);
  if (segments.length && (allLocales as readonly string[]).includes(segments[0])) segments.shift();
  return segments.length === 1 && segments[0] === "products";
}

export function SearchLink({ label }: { label: string }) {
  // The address is read on click, not while rendering, so the header stays static.
  return (
    <Link
      href={`/products${PRODUCT_SEARCH_HASH}`}
      scroll={false}
      onClick={(event) => {
        if (onShopPage()) {
          event.preventDefault();
          window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.search}${PRODUCT_SEARCH_HASH}`);
          focusProductSearch();
        } else {
          // Arriving on the shop: start at the top, then ProductSearchFocus scrolls to the box.
          window.scrollTo(0, 0);
        }
      }}
      className="grid size-11 place-items-center rounded-full text-forest-900 hover:bg-forest-900/5"
      aria-label={label}
    >
      <Search className="size-5" aria-hidden="true" />
    </Link>
  );
}
