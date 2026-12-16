import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "@/components/forms/contact-form";
import { PageHero } from "@/components/public/page-hero";
import { SocialIcon } from "@/components/ui/social-icon";
import { SectionHeading } from "@/components/ui/section-heading";
import { Link } from "@/i18n/navigation";
import { getPage, getSiteSettings } from "@/lib/content/site";
import { cmsPageMetadata } from "@/lib/page-metadata";
import { whatsappLink } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "nav" });
  return cmsPageMetadata("contact", locale, "/contact", t("contact"));
}

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const { locale } = await params;
  const t = await getTranslations("contact");
  const tNav = await getTranslations("nav");
  const tCommon = await getTranslations("common");
  const tA11y = await getTranslations("a11y");
  const [page, settings] = await Promise.all([getPage("contact", locale), getSiteSettings(locale)]);
  const address = [settings.streetAddress, settings.city, settings.country].filter(Boolean).join(", ");
  const hasDetails = Boolean(settings.contactEmail || settings.phone || settings.whatsappNumber || settings.streetAddress);

  return (
    <>
      <PageHero eyebrow={page?.eyebrow} title={page?.title ?? tNav("contact")} subtitle={page?.subtitle} breadcrumbs={[{ label: tNav("contact") }]} compact />
      <div className="container-site grid gap-14 py-14 lg:grid-cols-12 lg:py-20">
        <section className="lg:col-span-5" aria-labelledby="details-heading">
          <SectionHeading id="details-heading" title={t("detailsTitle")} className="mb-8" />
          {hasDetails ? (
            <ul className="space-y-6">
              {settings.contactEmail ? (
                <li className="flex gap-4">
                  <Mail className="mt-1 size-5 shrink-0 text-forest-700" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-ink-500">{tCommon("email")}</p>
                    <a href={`mailto:${settings.contactEmail}`} className="text-lg hover:underline">
                      {settings.contactEmail}
                    </a>
                    {settings.salesEmail && settings.salesEmail !== settings.contactEmail ? (
                      <a href={`mailto:${settings.salesEmail}`} className="block hover:underline">
                        {settings.salesEmail}
                      </a>
                    ) : null}
                  </div>
                </li>
              ) : null}
              {settings.phone ? (
                <li className="flex gap-4">
                  <Phone className="mt-1 size-5 shrink-0 text-forest-700" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-ink-500">{tCommon("phone")}</p>
                    <a href={`tel:${settings.phone.replace(/\s+/g, "")}`} className="text-lg hover:underline">
                      {settings.phone}
                    </a>
                  </div>
                </li>
              ) : null}
              {settings.whatsappNumber ? (
                <li className="flex gap-4">
                  <MessageCircle className="mt-1 size-5 shrink-0 text-forest-700" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-ink-500">{tCommon("whatsapp")}</p>
                    <a href={whatsappLink(settings.whatsappNumber)} target="_blank" rel="noopener noreferrer" className="text-lg hover:underline">
                      {tCommon("chatOnWhatsapp")}
                      <span className="sr-only"> {tA11y("external")}</span>
                    </a>
                  </div>
                </li>
              ) : null}
              {address ? (
                <li className="flex gap-4">
                  <MapPin className="mt-1 size-5 shrink-0 text-forest-700" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-ink-500">{tCommon("address")}</p>
                    <address className="text-lg not-italic">{address}</address>
                    {settings.addressNote ? <p className="mt-1 text-ink-600">{settings.addressNote}</p> : null}
                  </div>
                </li>
              ) : null}
              {settings.openingHours ? (
                <li className="flex gap-4">
                  <Clock className="mt-1 size-5 shrink-0 text-forest-700" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-ink-500">{tCommon("openingHours")}</p>
                    <p className="whitespace-pre-line">{settings.openingHours}</p>
                  </div>
                </li>
              ) : null}
            </ul>
          ) : (
            <p className="text-ink-600">{t("notConfigured")}</p>
          )}
          {settings.social.length ? (
            <ul className="mt-8 flex gap-3">
              {settings.social.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex size-11 items-center justify-center rounded-full border border-ink-300 hover:border-ink-900"
                  >
                    <SocialIcon network={social.label} className="size-5" />
                    <span className="sr-only">
                      {social.label} {tA11y("external")}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
          <div className="mt-10 border-l-2 border-leaf-500 pl-5">
            <p className="font-semibold">{t("businessPrompt")}</p>
            <Link href="/business#inquiry" className="mt-1 inline-block text-forest-700 underline underline-offset-4">
              {t("businessLink")}
            </Link>
          </div>
        </section>
        <section className="lg:col-span-7" aria-labelledby="form-heading">
          <SectionHeading id="form-heading" title={t("formTitle")} className="mb-8" />
          <ContactForm />
        </section>
      </div>
      {settings.mapEmbedUrl ? (
        <section aria-labelledby="map-heading" className="border-t border-ink-900/10">
          <h2 id="map-heading" className="sr-only">
            {t("findUs")}
          </h2>
          <iframe
            src={settings.mapEmbedUrl}
            title={t("mapTitle")}
            className="block h-[26rem] w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </section>
      ) : null}
    </>
  );
}
