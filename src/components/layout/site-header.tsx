import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getNavigation, getSiteSettings } from "@/lib/content/site";
import { publicStorageUrl } from "@/lib/storage";
import { buttonClasses } from "@/components/ui/button";
import { Wordmark } from "./logo";
import { NavLink } from "./nav-link";
import { LanguageSwitcher } from "./language-switcher";
import { MobileMenu } from "./mobile-menu";
import { QuoteIndicator } from "./quote-indicator";

export interface HeaderLink {
  href: string;
  label: string;
}

export async function SiteHeader({ locale }: { locale: string }) {
  const t = await getTranslations("nav");
  const tA11y = await getTranslations("a11y");
  const [navigation, settings] = await Promise.all([getNavigation(locale), getSiteSettings(locale)]);
  const logoUrl = publicStorageUrl(settings.logoPath);

  // Fallback keeps the site navigable if the menu has not been configured.
  const items: HeaderLink[] = navigation.header.length
    ? navigation.header.filter((item) => !item.isExternal).map(({ href, label }) => ({ href, label }))
    : (["about", "process", "products", "business", "sustainability", "gallery", "contact"] as const).map((key) => ({
        href: `/${key}`,
        label: t(key),
      }));

  return (
    <header className="sticky top-0 z-40 border-b border-ink-900/10 bg-fibre-50/92 backdrop-blur supports-[backdrop-filter]:bg-fibre-50/80">
      <div className="container-site flex h-16 items-center justify-between gap-6 lg:h-20">
        <Link href="/" aria-label={tA11y("home")} className="shrink-0">
          <Wordmark logoUrl={logoUrl} name={settings.companyName} />
        </Link>
        <nav aria-label={tA11y("mainNavigation")} className="hidden lg:block">
          <ul className="flex items-center gap-1 xl:gap-2">
            {items.map((item) => (
              <li key={item.href}>
                <NavLink
                  href={item.href}
                  className="relative px-2.5 py-2 text-[0.9375rem] font-medium text-ink-700 transition-colors hover:text-ink-950 after:absolute after:inset-x-2.5 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-forest-700 after:transition-transform hover:after:scale-x-100"
                  activeClassName="text-forest-800 after:scale-x-100"
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1 sm:gap-2">
          <LanguageSwitcher className="hidden sm:inline-flex" />
          <QuoteIndicator />
          <Link href="/business" className={buttonClasses("primary", "sm", "hidden md:inline-flex")}>
            {t("requestQuote")}
          </Link>
          <MobileMenu items={items} quoteLabel={t("requestQuote")} logoUrl={logoUrl} companyName={settings.companyName} />
        </div>
      </div>
    </header>
  );
}
