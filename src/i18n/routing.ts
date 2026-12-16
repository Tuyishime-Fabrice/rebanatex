import { defineRouting } from "next-intl/routing";
import { defaultLocale, enabledLocales } from "./config";

export const routing = defineRouting({
  locales: enabledLocales,
  defaultLocale,
  // English lives at "/", other languages at "/fr", "/rw".
  localePrefix: "as-needed",
  localeCookie: { maxAge: 60 * 60 * 24 * 365 },
});
