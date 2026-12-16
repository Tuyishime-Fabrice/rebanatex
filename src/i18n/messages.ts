import type { Locale } from "./config";
import en from "@/messages/en.json";

export type Messages = typeof en;

type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };

function merge<T extends Record<string, unknown>>(base: T, override: DeepPartial<T>): T {
  const result: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(override)) {
    const current = result[key];
    if (value && typeof value === "object" && current && typeof current === "object") {
      result[key] = merge(current as Record<string, unknown>, value as Record<string, unknown>);
    } else if (value !== undefined && value !== "") {
      result[key] = value;
    }
  }
  return result as T;
}

/**
 * Loads a dictionary. Missing keys in a non-default language fall back to
 * English so the interface never shows raw keys while a translation is in
 * progress.
 */
export async function loadMessages(locale: Locale): Promise<Messages> {
  if (locale === "en") return en;
  const loaders: Record<Exclude<Locale, "en">, () => Promise<{ default: unknown }>> = {
    fr: () => import("@/messages/fr.json"),
    rw: () => import("@/messages/rw.json"),
  };
  const dictionary = (await loaders[locale]()).default as DeepPartial<Messages>;
  return merge(en, dictionary);
}
