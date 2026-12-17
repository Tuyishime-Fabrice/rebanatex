"use client";

import { useSyncExternalStore } from "react";

/**
 * Quotation list kept in the visitor's browser (localStorage). It holds only
 * product ids and quantities; names and availability are always re-read from
 * the database when the quotation is submitted.
 */
export interface QuoteItem {
  productId: string;
  quantity?: number;
  notes?: string;
}

const KEY = "rebanatex:quote:v1";
const listeners = new Set<() => void>();
let cache: QuoteItem[] | null = null;
const EMPTY: QuoteItem[] = [];

function read(): QuoteItem[] {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    cache = Array.isArray(parsed)
      ? parsed
          .filter((item): item is QuoteItem => typeof item === "object" && item !== null && typeof (item as QuoteItem).productId === "string")
          .slice(0, 50)
      : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(items: QuoteItem[]) {
  cache = items;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    // Storage may be unavailable (private mode); the list still works in memory.
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useQuoteItems(): QuoteItem[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export const quoteStore = {
  /** Adds a product; with a quantity, sets that quantity (also for a product already in the list). */
  add(productId: string, quantity?: number) {
    const items = read();
    const qty = quantity && quantity > 0 ? Math.min(Math.round(quantity), 1_000_000) : undefined;
    if (items.some((item) => item.productId === productId)) {
      if (qty) write(items.map((item) => (item.productId === productId ? { ...item, quantity: qty } : item)));
      return;
    }
    if (items.length >= 50) return;
    write([...items, { productId, ...(qty ? { quantity: qty } : {}) }]);
  },
  remove(productId: string) {
    write(read().filter((item) => item.productId !== productId));
  },
  update(productId: string, patch: Partial<Omit<QuoteItem, "productId">>) {
    write(read().map((item) => (item.productId === productId ? { ...item, ...patch } : item)));
  },
  clear() {
    write([]);
  },
};
