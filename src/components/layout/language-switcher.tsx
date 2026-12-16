"use client";

import { useLocale, useTranslations } from "next-intl";
import { Globe } from "lucide-react";
import { Suspense, useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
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
