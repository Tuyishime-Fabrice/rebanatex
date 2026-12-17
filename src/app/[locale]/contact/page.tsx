import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ContactForm } from "@/components/forms/contact-form";
import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { SplitHero, ValueStrip } from "@/components/public/design-sections";
import { SocialIcon } from "@/components/ui/social-icon";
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

  const tValues = await getTranslations("values");
  const place = [settings.city, settings.country].filter(Boolean).join(", ");

  return (
    <>
      <SplitHero
        title={page?.title ?? tNav("contact")}
        subtitle={page?.subtitle}
        breadcrumbs={<Breadcrumbs items={[{ label: tNav("contact") }]} />}
        bordered
      />
      <div className="container-site grid gap-12 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,552px)] lg:gap-16 lg:py-16">
        <section aria-labelledby="details-heading">
          <h2 id="details-heading" className="heading-3 title-case max-w-md">
            {t("readyTitle")}
          </h2>
          <p className="mt-5 max-w-md text-base leading-[1.6] text-ink-600">{t("readyLead")}</p>
          {hasDetails ? (
            <dl className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {settings.phone || settings.whatsappNumber ? (
                <div>
                  <dt className="font-medium text-ink-950">{t("callCenter")}</dt>
                  {settings.phone ? (
                    <dd className="mt-1.5">
                      <a href={`tel:${settings.phone.replace(/\s+/g, "")}`} className="text-ink-600 hover:text-forest-900 hover:underline">
                        {settings.phone}
                      </a>
                    </dd>
                  ) : null}
                  {settings.whatsappNumber ? (
                    <dd className="mt-1">
                      <a href={whatsappLink(settings.whatsappNumber)} target="_blank" rel="noopener noreferrer" className="text-ink-600 hover:text-forest-900 hover:underline">
                        {tCommon("chatOnWhatsapp")}
                        <span className="sr-only"> {tA11y("external")}</span>
                      </a>
                    </dd>
                  ) : null}
                </div>
              ) : null}
              {address || place ? (
                <div>
                  <dt className="font-medium text-ink-950">{t("location")}</dt>
                  <dd className="mt-1.5 text-ink-600">
                    <address className="not-italic">{address || place}</address>
                    {settings.addressNote ? <p className="mt-1 text-sm">{settings.addressNote}</p> : null}
                  </dd>
                </div>
              ) : null}
              {settings.contactEmail ? (
                <div>
                  <dt className="font-medium text-ink-950">{t("email")}</dt>
                  <dd className="mt-1.5">
                    <a href={`mailto:${settings.contactEmail}`} className="break-all text-ink-600 hover:text-forest-900 hover:underline">
                      {settings.contactEmail}
                    </a>
                  </dd>
                  {settings.salesEmail && settings.salesEmail !== settings.contactEmail ? (
                    <dd className="mt-1">
                      <a href={`mailto:${settings.salesEmail}`} className="break-all text-ink-600 hover:text-forest-900 hover:underline">
                        {settings.salesEmail}
                      </a>
                    </dd>
                  ) : null}
                </div>
              ) : null}
              {settings.social.length ? (
                <div>
                  <dt className="font-medium text-ink-950">{t("social")}</dt>
                  <dd className="mt-2.5">
                    <ul className="flex gap-2">
                      {settings.social.map((social) => (
                        <li key={social.label}>
                          <a href={social.url} target="_blank" rel="noopener noreferrer" className="grid size-9 place-items-center rounded-sm text-ink-950 hover:bg-forest-900/5">
                            <SocialIcon network={social.label} className="size-5" />
                            <span className="sr-only">
                              {social.label} {tA11y("external")}
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ) : null}
              {settings.openingHours ? (
                <div>
                  <dt className="font-medium text-ink-950">{tCommon("openingHours")}</dt>
                  <dd className="mt-1.5 whitespace-pre-line text-ink-600">{settings.openingHours}</dd>
                </div>
              ) : null}
            </dl>
          ) : (
            <p className="mt-8 text-ink-600">{t("notConfigured")}</p>
          )}
          <div className="mt-10 border-l-[3px] border-forest-900 pl-5">
            <p className="font-medium">{t("businessPrompt")}</p>
            <Link href="/business#inquiry" className="mt-1 inline-block font-medium text-forest-900 underline decoration-sprout decoration-2 underline-offset-4">
              {t("businessLink")}
            </Link>
          </div>
        </section>
        <section aria-labelledby="form-heading" className="form-underline rounded-xl bg-[#dfe3d3] p-6 sm:p-10 lg:p-[52px]">
          <h2 id="form-heading" className="heading-3 title-case mb-6">
            {t("formTitle")}
          </h2>
          <ContactForm />
        </section>
      </div>
      {settings.mapEmbedUrl ? (
        <section aria-labelledby="map-heading" className="container-site pb-14 lg:pb-16">
          <h2 id="map-heading" className="sr-only">
            {t("findUs")}
          </h2>
          <iframe
            src={settings.mapEmbedUrl}
            title={t("mapTitle")}
            className="block h-[22rem] w-full rounded-xl border border-fibre-300 lg:h-[23rem]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </section>
      ) : null}
      <ValueStrip
        items={[
          { icon: "leaf", title: tValues("biodegradableTitle"), text: tValues("biodegradableText") },
          { icon: "hand-heart", title: tValues("handwovenTitle"), text: tValues("handwovenText") },
          { icon: "truck", title: tValues("deliveryTitle"), text: settings.deliveryNote },
          { icon: "palette", title: tValues("customTitle"), text: tValues("customText") },
        ]}
      />
    </>
  );
}
