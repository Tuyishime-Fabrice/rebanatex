import { getTranslations } from "next-intl/server";
import { Search } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getNavigation, getSiteSettings } from "@/lib/content/site";
import { publicStorageUrl } from "@/lib/storage";
import { buttonClasses } from "@/components/ui/button";
import { Wordmark } from "./logo";
import { NavLink } from "./nav-link";
import { MobileMenu } from "./mobile-menu";
import { QuoteBag } from "./quote-bag";
import { AnnouncementBar } from "./announcement-bar";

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
    : [
        { href: "/", label: t("home") },
        { href: "/products", label: t("shop") },
        { href: "/materials", label: t("materials") },
        { href: "/process", label: t("process") },
        { href: "/about", label: t("about") },
      ];

  return (
    <>
      <AnnouncementBar announcement={settings.announcement} />
      <header className="sticky top-0 z-40 border-b border-fibre-200 bg-fibre-50/95 backdrop-blur supports-[backdrop-filter]:bg-fibre-50/85">
        <div className="container-site flex h-16 items-center justify-between gap-6 lg:h-[76px]">
          <Link href="/" aria-label={tA11y("home")} className="shrink-0">
            <Wordmark logoUrl={logoUrl} name={settings.companyName} />
          </Link>
          <nav aria-label={tA11y("mainNavigation")} className="hidden lg:block">
            <ul className="flex items-center gap-7 xl:gap-9">
              {items.map((item) => (
                <li key={item.href}>
                  <NavLink
                    href={item.href}
                    className="relative py-2 text-sm font-medium text-forest-900 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-sprout after:transition-transform hover:after:scale-x-100"
                    activeClassName="after:scale-x-100"
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-1.5">
            <Link href="/business?type=custom_product#inquiry" className={buttonClasses("outline", "md", "mr-1.5 hidden md:inline-flex")}>
              {t("customOrders")}
            </Link>
            <Link href="/products#product-search" className="grid size-11 place-items-center rounded-full text-forest-900 hover:bg-forest-900/5" aria-label={t("search")}>
              <Search className="size-5" aria-hidden="true" />
            </Link>
            <QuoteBag contactEmail={settings.salesEmail ?? settings.contactEmail} phone={settings.phone} />
            <MobileMenu items={items} quoteLabel={t("customOrders")} logoUrl={logoUrl} companyName={settings.companyName} />
          </div>
        </div>
      </header>
    </>
  );
}
