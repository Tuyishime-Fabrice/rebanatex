import { getTranslations } from "next-intl/server";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getNavigation, getSiteSettings, type NavItem } from "@/lib/content/site";
import { SocialIcon } from "@/components/ui/social-icon";
import { whatsappLink } from "@/lib/utils";
import { publicStorageUrl } from "@/lib/storage";
import { Wordmark } from "./logo";
import { LanguageSwitcher } from "./language-switcher";

function FooterLinks({ title, items }: { title: string; items: NavItem[] }) {
  if (!items.length) return null;
  return (
    <div>
      <h2 className="font-sans text-xs font-semibold tracking-[0.16em] text-fibre-400 uppercase">{title}</h2>
      <ul className="mt-4 space-y-2.5">
        {items.map((item) => (
          <li key={item.id}>
            {item.isExternal ? (
              <a href={item.href} className="text-fibre-100 transition-colors hover:text-white" target="_blank" rel="noopener noreferrer">
                {item.label}
              </a>
            ) : (
              <Link href={item.href} className="text-fibre-100 transition-colors hover:text-white">
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function SiteFooter({ locale }: { locale: string }) {
  const t = await getTranslations("footer");
  const tA11y = await getTranslations("a11y");
  const tCommon = await getTranslations("common");
  const tNav = await getTranslations("nav");
  const [navigation, settings] = await Promise.all([getNavigation(locale), getSiteSettings(locale)]);
  const address = [settings.streetAddress, settings.city, settings.country].filter(Boolean).join(", ");

  return (
    <footer className="fibre-texture-dark mt-auto text-fibre-100">
      <div className="container-site grid gap-12 py-16 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-4">
          <Wordmark tone="light" logoUrl={publicStorageUrl(settings.logoPath)} name={settings.companyName} />
          {settings.tagline ? <p className="mt-4 font-display text-lg text-fibre-50">{settings.tagline}</p> : null}
          {settings.footerAbout ? <p className="mt-5 max-w-sm leading-relaxed text-fibre-200">{settings.footerAbout}</p> : null}
          {settings.social.length ? (
            <div className="mt-6">
              <p className="sr-only">{t("follow")}</p>
              <ul className="flex flex-wrap gap-2">
                {settings.social.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="grid size-10 place-items-center rounded-sm border border-fibre-100/20 text-fibre-100 transition-colors hover:border-fibre-400 hover:text-white"
                      aria-label={`${link.label} ${tA11y("external")}`}
                    >
                      <SocialIcon network={link.label} className="size-4.5" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
        <nav aria-label={tA11y("footerNavigation")} className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-5">
          <FooterLinks title={t("company")} items={navigation["footer-company"]} />
          <FooterLinks title={t("products")} items={navigation["footer-products"]} />
          <FooterLinks title={t("support")} items={navigation["footer-support"]} />
        </nav>
        <div className="lg:col-span-3">
          <h2 className="font-sans text-xs font-semibold tracking-[0.16em] text-fibre-400 uppercase">{t("contact")}</h2>
          <ul className="mt-4 space-y-3 text-fibre-100">
            {address ? (
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-4.5 shrink-0 text-fibre-400" aria-hidden="true" />
                <span>{address}</span>
              </li>
            ) : null}
            {settings.contactEmail ? (
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4.5 shrink-0 text-fibre-400" aria-hidden="true" />
                <a href={`mailto:${settings.contactEmail}`} className="break-all hover:text-white">{settings.contactEmail}</a>
              </li>
            ) : null}
            {settings.phone ? (
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4.5 shrink-0 text-fibre-400" aria-hidden="true" />
                <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="hover:text-white">{settings.phone}</a>
              </li>
            ) : null}
            {settings.whatsappNumber ? (
              <li className="flex gap-3">
                <MessageCircle className="mt-0.5 size-4.5 shrink-0 text-fibre-400" aria-hidden="true" />
                <a href={whatsappLink(settings.whatsappNumber)} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                  {tCommon("chatOnWhatsapp")}
                </a>
              </li>
            ) : null}
            <li>
              <Link href="/contact" className="font-semibold text-white underline decoration-fibre-400 underline-offset-4">
                {tNav("contact")}
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-fibre-100/10">
        <div className="container-site flex flex-col gap-4 py-6 text-sm text-fibre-200 sm:flex-row sm:items-center sm:justify-between">
          <p>
            <CopyrightYear template={t.raw("rights") as string} company={settings.legalName ?? settings.companyName} />
            <span className="mx-2" aria-hidden="true">·</span>
            {t("madeIn")}
          </p>
          <div className="flex items-center gap-5">
            {navigation.legal.map((item) => (
              <Link key={item.id} href={item.href} className="hover:text-white">
                {item.label}
              </Link>
            ))}
            <LanguageSwitcher tone="light" />
          </div>
        </div>
      </div>
    </footer>
  );
}

async function CopyrightYear({ template, company }: { template: string; company: string }) {
  "use cache";
  // The year is cached with the shell and refreshed whenever content revalidates.
  const year = new Date().getFullYear();
  return <>{template.replace("{year}", String(year)).replace("{company}", company)}</>;
}
