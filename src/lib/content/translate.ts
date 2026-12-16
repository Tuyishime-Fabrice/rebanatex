import { defaultLocale } from "@/i18n/config";

/**
 * Picks the translation for `locale`, falling back to the default language,
 * so a page never renders empty while a translation is pending.
 */
export function pickTranslation<T extends { locale: string }>(rows: T[] | null | undefined, locale: string): T | undefined {
  if (!rows?.length) return undefined;
  return rows.find((row) => row.locale === locale) ?? rows.find((row) => row.locale === defaultLocale) ?? rows[0];
}

export function localesFor(locale: string): string[] {
  return locale === defaultLocale ? [defaultLocale] : [locale, defaultLocale];
}

export function logQueryError(scope: string, error: { message: string } | null | undefined) {
  if (error) console.error(`[content] ${scope}: ${error.message}`);
}
