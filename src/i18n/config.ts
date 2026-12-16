/**
 * Locale configuration.
 *
 * English is the launch language. French and Kinyarwanda are fully wired into
 * routing, dictionaries and the database, but stay disabled until their
 * translations have been professionally reviewed. Enable them with
 * NEXT_PUBLIC_ENABLED_LOCALES=en,fr,rw (and mark them enabled in the
 * `languages` table) — no code change required.
 */
export const allLocales = ["en", "fr", "rw"] as const;
export type Locale = (typeof allLocales)[number];
export const defaultLocale: Locale = "en";

export const localeLabels: Record<Locale, { native: string; english: string; htmlLang: string; ogLocale: string }> = {
  en: { native: "English", english: "English", htmlLang: "en", ogLocale: "en_GB" },
  fr: { native: "Français", english: "French", htmlLang: "fr", ogLocale: "fr_FR" },
  rw: { native: "Ikinyarwanda", english: "Kinyarwanda", htmlLang: "rw", ogLocale: "rw_RW" },
};

function parseEnabledLocales(raw: string | undefined): Locale[] {
  const requested = (raw ?? defaultLocale)
    .split(",")
    .map((value) => value.trim())
    .filter((value): value is Locale => (allLocales as readonly string[]).includes(value));
  const unique = Array.from(new Set<Locale>([defaultLocale, ...requested]));
  return allLocales.filter((locale) => unique.includes(locale));
}

export const enabledLocales: Locale[] = parseEnabledLocales(process.env.NEXT_PUBLIC_ENABLED_LOCALES);

export function isLocale(value: string): value is Locale {
  return (enabledLocales as string[]).includes(value);
}
