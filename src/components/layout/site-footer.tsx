import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getNavigation, getPage, getSiteSettings, type NavItem } from "@/lib/content/site";
import { SocialIcon } from "@/components/ui/social-icon";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { whatsappLink } from "@/lib/utils";
import { LocaleLinks } from "./language-switcher";

function FooterLink({ item }: { item: NavItem }) {
  const className = "text-[0.9375rem] leading-[1.6] text-mist transition-colors hover:text-cream";
  return item.isExternal ? (
    <a href={item.href} className={className} target="_blank" rel="noopener noreferrer">
      {item.label}
    </a>
  ) : (
    <Link href={item.href} className={className}>
      {item.label}
    </Link>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-sans text-xs leading-[1.6] font-normal tracking-[0.12em] text-cream uppercase">{title}</h2>
      <ul className="mt-3 space-y-3">{children}</ul>
    </div>
  );
}

export async function SiteFooter({ locale }: { locale: string }) {
  const t = await getTranslations("footer");
  const tA11y = await getTranslations("a11y");
  const tCommon = await getTranslations("common");
  const tNav = await getTranslations("nav");
  const [navigation, settings, terms] = await Promise.all([getNavigation(locale), getSiteSettings(locale), getPage("terms", locale)]);
  const place = [settings.city, settings.country].filter(Boolean).join(", ");

  return (
    <footer className="mt-auto overflow-hidden bg-forest-900 text-mist">
      <div className="container-site pt-16 pb-8 lg:pt-[102px]">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)] lg:gap-[clamp(3rem,10vw,186px)]">
          <div className="flex flex-col gap-[18px]">
            <h2 className="heading-3 title-case text-cream">{t("newsletterTitle")}</h2>
            <p className="text-[0.9375rem] leading-[1.6]">{t("newsletterLead")}</p>
            <div className="pb-4">
              <NewsletterForm />
            </div>
          </div>
          <nav aria-label={tA11y("footerNavigation")} className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {navigation["footer-products"].length ? (
              <FooterColumn title={t("products")}>
                {navigation["footer-products"].map((item) => (
                  <li key={item.id}>
                    <FooterLink item={item} />
                  </li>
                ))}
              </FooterColumn>
            ) : null}
            {navigation["footer-company"].length ? (
              <FooterColumn title={t("company")}>
                {navigation["footer-company"].map((item) => (
                  <li key={item.id}>
                    <FooterLink item={item} />
                  </li>
                ))}
              </FooterColumn>
            ) : null}
            <FooterColumn title={t("contact")}>
              {place ? <li className="text-[0.9375rem] leading-[1.6]">{place}</li> : null}
              {settings.contactEmail ? (
                <li>
                  <a href={`mailto:${settings.contactEmail}`} className="text-[0.9375rem] break-all text-mist hover:text-cream">
                    {settings.contactEmail}
                  </a>
                </li>
              ) : null}
              {settings.phone ? (
                <li>
                  <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="text-[0.9375rem] text-mist hover:text-cream">
                    {settings.phone}
                  </a>
                </li>
              ) : null}
              {settings.whatsappNumber ? (
                <li>
                  <a href={whatsappLink(settings.whatsappNumber)} target="_blank" rel="noopener noreferrer" className="text-[0.9375rem] text-mist hover:text-cream">
                    {tCommon("chatOnWhatsapp")}
                  </a>
                </li>
              ) : null}
              {navigation["footer-support"].map((item) => (
                <li key={item.id}>
                  <FooterLink item={item} />
                </li>
              ))}
              {!navigation["footer-support"].length ? (
                <li>
                  <Link href="/contact" className="text-[0.9375rem] text-mist hover:text-cream">
                    {tNav("contact")}
                  </Link>
                </li>
              ) : null}
            </FooterColumn>
          </nav>
        </div>

        {settings.social.length ? (
          <ul className="mt-10 flex flex-wrap gap-2" aria-label={t("follow")}>
            {settings.social.map((link) => (
              <li key={link.label}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="grid size-11 place-items-center rounded-full border border-cream/30 text-cream transition-colors hover:border-sprout hover:text-sprout"
                  aria-label={`${link.label} ${tA11y("external")}`}
                >
                  <SocialIcon network={link.label} className="size-4.5" />
                </a>
              </li>
            ))}
          </ul>
        ) : null}

        {/* Oversized brand wordmark (decorative logotype), stretched to the content width. */}
        <svg viewBox="0 0 1280 140" className="mt-12 block h-auto w-full select-none lg:mt-16" aria-hidden="true" focusable="false">
          <text x="0" y="124" textLength="1280" lengthAdjust="spacing" className="fill-cream/20 font-display font-bold" style={{ fontSize: 172.8 }}>
            {settings.companyName}
          </text>
        </svg>

        <div className="mt-10 flex flex-col gap-4 border-t border-cream pt-6 text-[0.8125rem] leading-[1.6] sm:flex-row sm:items-center sm:justify-between lg:mt-16">
          <p>
            <CopyrightYear template={t.raw("rights") as string} company={settings.legalName ?? settings.companyName} /> {t("madeIn")}.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            {navigation.legal.map((item) => (
              <Link key={item.id} href={item.href} className="hover:text-cream">
                {item.label}
              </Link>
            ))}
            {terms ? (
              <Link href="/terms" className="hover:text-cream">
                {terms.title}
              </Link>
            ) : null}
            <LocaleLinks />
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
