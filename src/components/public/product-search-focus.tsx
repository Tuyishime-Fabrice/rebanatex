"use client";

import { useEffect } from "react";

const TARGET_ID = "product-search";
export const PRODUCT_SEARCH_HASH = `#${TARGET_ID}`;

/**
 * Scrolls to the shop's search box and focuses it. The box is part of the
 * streamed results, so it may not exist yet: wait up to five seconds. The
 * box's scroll margin keeps it clear of the sticky header.
 */
export function focusProductSearch() {
  const started = performance.now();
  const attempt = () => {
    const input = document.getElementById(TARGET_ID) as HTMLInputElement | null;
    if (!input) {
      if (performance.now() - started < 5000) requestAnimationFrame(attempt);
      return;
    }
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    input.scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" });
    input.focus({ preventScroll: true });
  };
  requestAnimationFrame(attempt);
}

/** On the shop page: handle arriving at, or switching to, /products#product-search. */
export function ProductSearchFocus() {
  useEffect(() => {
    const check = () => {
      if (window.location.hash === PRODUCT_SEARCH_HASH) focusProductSearch();
    };
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, []);
  return null;
}
