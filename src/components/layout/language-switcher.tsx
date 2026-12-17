"use client";

import { useLocale, useTranslations } from "next-intl";
import { Globe } from "lucide-react";
import { Suspense, useTransition } from "react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { enabledLocales, localeLabels, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

/** Switches to the equivalent page in another language. */
type SwitcherProps = { className?: string; tone?: "dark" | "light" };

/** Language selector; the current path is request data, so it streams in after the shell. */
export function LanguageSwitcher(props: SwitcherProps) {
  if (enabledLocales.length < 2) return null;
  return (
    <Suspense fallback={<span className={cn("inline-block h-7 w-24", props.className)} aria-hidden="true" />}>
      <Switcher {...props} />
    </Suspense>
  );
}

function Switcher({ className, tone = "dark" }: SwitcherProps) {
  const t = useTranslations("language");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <label className={cn("relative inline-flex items-center gap-1.5 text-sm", tone === "light" ? "text-fibre-100" : "text-ink-700", className)}>
      <Globe className="size-4" aria-hidden="true" />
      <span className="sr-only">{t("change")}</span>
      <select
        value={locale}
        disabled={pending}
        onChange={(event) => {
          const next = event.target.value as Locale;
          startTransition(() => {
            const query = typeof window === "undefined" ? "" : window.location.search;
            router.replace(`${pathname}${query}`, { locale: next, scroll: false });
          });
        }}
        className={cn("cursor-pointer appearance-none bg-transparent py-1 pr-1 font-semibold focus-visible:outline-2", tone === "light" && "text-fibre-50")}
      >
        {enabledLocales.map((code) => (
          <option key={code} value={code} lang={localeLabels[code].htmlLang} className="text-ink-900">
            {localeLabels[code].native}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Inline "EN / FR" links (footer), each pointing at the same page in that language. */
export function LocaleLinks({ className }: { className?: string }) {
  if (enabledLocales.length < 2) return null;
  return (
    <Suspense fallback={<span className={className} aria-hidden="true" />}>
      <LocaleLinksInner className={className} />
    </Suspense>
  );
}

function LocaleLinksInner({ className }: { className?: string }) {
  const t = useTranslations("language");
  const locale = useLocale();
  const pathname = usePathname();
  return (
    <nav aria-label={t("label")} className={className}>
      <ul className="flex items-center">
        {enabledLocales.map((code, index) => (
          <li key={code} className="flex items-center">
            {index > 0 ? <span className="px-1.5 text-mist" aria-hidden="true">/</span> : null}
            <Link
              href={pathname}
              locale={code}
              lang={localeLabels[code].htmlLang}
              hrefLang={localeLabels[code].htmlLang}
              aria-current={code === locale ? "true" : undefined}
              className={cn("uppercase hover:text-cream", code === locale ? "text-cream" : "text-mist")}
            >
              <span aria-hidden="true">{code}</span>
              <span className="sr-only">{localeLabels[code].native}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
