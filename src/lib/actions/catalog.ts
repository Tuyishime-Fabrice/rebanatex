"use server";

import { z } from "zod";
import { getProductsByIds, type ProductCard } from "@/lib/content/catalog";
import { isLocale } from "@/i18n/config";

const idsSchema = z.array(z.guid()).max(50);

/** Public product cards for the visitor's quotation list (published products only). */
export async function getQuoteProducts(ids: unknown, locale: unknown): Promise<ProductCard[]> {
  const parsed = idsSchema.safeParse(ids);
  if (!parsed.success || !parsed.data.length) return [];
  const lang = typeof locale === "string" && isLocale(locale) ? locale : "en";
  return getProductsByIds(parsed.data, lang);
}
