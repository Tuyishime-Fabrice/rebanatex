import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ContentImage } from "@/components/ui/content-image";
import { Eyebrow } from "@/components/ui/action-link";
import { RichText } from "@/components/ui/rich-text";
import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { ContentSection } from "@/components/public/content-section";
import { CustomOrderBanner, SplitHero, ValueStrip } from "@/components/public/design-sections";
import { fabricIntroduction, fabricSpecifications } from "@/content/materials";
import { getProduct, listProducts } from "@/lib/content/catalog";
import { getPage, getSiteSettings } from "@/lib/content/site";
import { cmsPageMetadata } from "@/lib/page-metadata";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/materials">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "nav" });
  return cmsPageMetadata("materials", locale, "/materials", t("materials"));
}

// Mosaic spans from the design: wide, narrow / three equal / narrow, wide.
const SPANS = ["lg:col-span-2", "", "", "", "", "", "lg:col-span-2"];

export default async function MaterialsPage({ params }: PageProps<"/[locale]/materials">) {
  const { locale } = await params;
  const t = await getTranslations("materials");
  const tNav = await getTranslations("nav");
  const tValues = await getTranslations("values");
  const [page, home, settings, fabrics] = await Promise.all([
    getPage("materials", locale),
    getPage("home", locale),
    getSiteSettings(locale),
    listProducts({ locale, category: "fabric", limit: 12, sort: "featured" }),
  ]);
  // Mosaic tiles: every photo of the fabric products (a product without photos still gets a tile).
  const details = (await Promise.all(fabrics.items.slice(0, 6).map((item) => getProduct(item.slug, locale)))).filter((item) => item !== null);
  const productTiles = details
    .flatMap((product) =>
      product.images.length
        ? product.images.map((image) => ({ key: image.id, href: `/products/${product.slug}`, name: product.name, path: image.path as string | null, alt: image.alt ?? product.name }))
        : [{ key: product.id, href: `/products/${product.slug}`, name: product.name, path: null, alt: product.name }],
    )
    .slice(0, 7);
  // Complete the last row of the mosaic (rows end after 2, 5 and 7 tiles) with workshop photos,
  // so a catalogue with only one or two fabric photos does not leave a half-empty row.
  const workshopTiles = [
    { key: "workshop-fibre", href: "/process", name: t("workshopFibre"), path: "/images/home-fabric.webp", alt: t("workshopFibreAlt") },
    { key: "workshop-weaving", href: "/process", name: t("workshopWeaving"), path: "/images/process-3-hand-weaving.webp", alt: t("workshopWeavingAlt") },
  ];
  const rowEnd = [2, 5, 7].find((end) => end >= productTiles.length) ?? productTiles.length;
  const tiles = productTiles.length ? [...productTiles, ...workshopTiles.slice(0, Math.max(0, rowEnd - productTiles.length))] : [];
  // Only filled-in specifications are shown; the list hides itself while all are empty.
  const specs = (Object.entries(fabricSpecifications) as [keyof typeof fabricSpecifications, string | null][]).filter(([, value]) => value);
  const sections = page?.sections ?? [];
  const offers = sections.filter((section) => section.key.startsWith("offer-"));
  const fabricIntro = sections.find((section) => section.key === "fabric");
  const others = sections.filter((section) => !section.key.startsWith("offer-") && section.key !== "fabric");

  return (
    <>
      <SplitHero
        title={page?.title ?? tNav("materials")}
        subtitle={page?.subtitle}
        imagePath={page?.heroImagePath ?? null}
        imageAlt={page?.title}
        breadcrumbs={<Breadcrumbs items={[{ label: tNav("shop"), href: "/products" }, { label: tNav("materials") }]} />}
      />

      <section className="pb-16 lg:pb-20" aria-labelledby="about-fabric-heading">
        <div className="container-site grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:gap-20">
          <div>
            <Eyebrow>{t("aboutFabricEyebrow")}</Eyebrow>
            <h2 id="about-fabric-heading" className="heading-3 title-case mt-2.5">
              {fabricIntroduction.heading}
            </h2>
            <RichText content={fabricIntroduction.body} className="mt-6 max-w-2xl text-base" />
          </div>
          {specs.length ? (
            <div>
              <h3 className="text-sm font-semibold text-ink-950">{t("specsTitle")}</h3>
              <dl className="mt-3 border-t border-fibre-200">
                {specs.map(([key, value]) => (
                  <div key={key} className="flex items-start justify-between gap-6 border-b border-fibre-200 py-4 text-sm leading-[1.6]">
                    <dt className="text-ink-500">{t(`specs.${key}`)}</dt>
                    <dd className="text-right font-medium text-ink-950">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
        </div>
      </section>

      {offers.length ? (
        <section className="pb-16 lg:pb-20" aria-label={t("offersLabel")}>
          <ul className="container-site grid divide-y divide-fibre-200 md:grid-cols-3 md:divide-x md:divide-y-0">
            {offers.map((offer) => (
              <li key={offer.id} className="px-6 py-6 text-center md:py-0">
                <h2 className="title-case font-display text-[1.375rem] font-medium">{offer.heading}</h2>
                {offer.body ? <RichText content={offer.body} className="mx-auto mt-3 max-w-xs text-sm" /> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {tiles.length ? (
        <section className="bg-[#e3ddcf] py-16 lg:py-20" aria-labelledby="fabric-heading">
          <div className="container-site">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-col gap-2">
                <Eyebrow>{fabricIntro?.eyebrow ?? t("fabricEyebrow")}</Eyebrow>
                <h2 id="fabric-heading" className="heading-3 title-case">
                  {fabricIntro?.heading ?? t("fabricTitle")}
                </h2>
              </div>
              {fabricIntro?.body ? <RichText content={fabricIntro.body} className="max-w-sm text-sm" /> : null}
            </div>
            <ul className="mt-8 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {tiles.map((tile, index) => (
                <li key={tile.key} className={cn(SPANS[index % SPANS.length])}>
                  <Link href={tile.href} className="group relative block overflow-hidden rounded-sm">
                    <ContentImage
                      path={tile.path}
                      alt={tile.alt}
                      sizes="(min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw"
                      // One fixed height per row on large screens, so wide and narrow tiles line up exactly.
                      ratio="aspect-[4/3] lg:aspect-auto lg:h-[375px]"
                      className="transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="absolute inset-0 grid place-items-center">
                      <span className="rounded-full border border-white/80 bg-black/15 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-sm">{tile.name}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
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

      {others.map((section, index) => (
        <ContentSection key={section.id} section={section} index={index} />
      ))}

      <CustomOrderBanner section={home?.sections.find((section) => section.key === "cta")} />
    </>
  );
}
