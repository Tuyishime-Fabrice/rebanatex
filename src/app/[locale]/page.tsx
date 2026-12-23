import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Leaf } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { buttonClasses } from "@/components/ui/button";
import { ContentImage } from "@/components/ui/content-image";
import { PillLink } from "@/components/ui/action-link";
import { ContentSection } from "@/components/public/content-section";
import {
  CustomOrderBanner,
  FeatureSplit,
  ImageHero,
  PartnerStrip,
  ProcessPhases,
  QuoteBanner,
  SectionHeader,
  ShowcaseCard,
} from "@/components/public/design-sections";
import { PriceLabel } from "@/components/public/product-meta";
import { getPage, type PageSection } from "@/lib/content/site";
import { getProduct, listProducts, type ProductDetail } from "@/lib/content/catalog";
import { getPartners, getProcessSteps, getTestimonials } from "@/lib/content/company";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const page = await getPage("home", locale);
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    ...buildMetadata({
      locale,
      path: "/",
      title: page?.metaTitle ?? t("defaultTitle"),
      description: page?.metaDescription ?? t("defaultDescription"),
      imagePath: page?.ogImagePath ?? page?.heroImagePath,
    }),
    title: { absolute: page?.metaTitle ?? t("defaultTitle") },
  };
}

// Sections the home layout places itself; any other published section is appended.
const PLACED = new Set(["intro", "fabric", "impact-story", "cta"]);

/** The fabric product shown in the "Banana fabric" section: the section's product link, else the first fabric product. */
async function getFabricProduct(section: PageSection | undefined, locale: string): Promise<ProductDetail | null> {
  const linked = section?.ctaHref?.match(/^\/products\/([a-z0-9-]+)$/)?.[1];
  if (linked) return getProduct(linked, locale);
  const { items } = await listProducts({ locale, category: "fabric", limit: 1 });
  return items[0] ? getProduct(items[0].slug, locale) : null;
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  const t = await getTranslations("home");

  const [page, featured, steps, testimonials, partners] = await Promise.all([
    getPage("home", locale),
    listProducts({ locale, featuredOnly: true, limit: 4 }),
    getProcessSteps(locale),
    getTestimonials(locale),
    getPartners(locale),
  ]);
  const section = (key: string) => page?.sections.find((item) => item.key === key);
  const fabricSection = section("fabric");
  const fabric = await getFabricProduct(fabricSection, locale);
  const phases = steps.slice(0, 4);
  const intro = section("intro");
  const impact = section("impact-story");

  return (
    <>
      <ImageHero
        title={page?.title ?? "RE-BANATEX"}
        subtitle={page?.subtitle}
        imagePath={page?.heroImagePath}
        primary={{ href: "/products", label: t("heroPrimary") }}
        secondary={{ href: "/process", label: t("heroSecondary") }}
      />

      <PartnerStrip partners={partners} label={t("partnersLabel")} />

      {intro ? <FeatureSplit section={intro} className="bg-white" /> : null}

      {featured.items.length ? (
        <section className="py-16 lg:py-20" aria-labelledby="collection-heading">
          <div className="container-site">
            <SectionHeader
              id="collection-heading"
              eyebrow={t("collectionEyebrow")}
              title={t("collectionTitle")}
              action={<PillLink href="/products">{t("viewAllProducts")}</PillLink>}
            />
            <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featured.items.map((product, index) => (
                <li key={product.id}>
                  <ShowcaseCard product={product} priority={index < 2} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <ProcessPhases steps={phases} eyebrow={t("processEyebrow")} title={t("processTitle", { count: phases.length })} lead={t("processLead")} />

      {fabric || fabricSection ? <FabricShowcase section={fabricSection} product={fabric} locale={locale} /> : null}

      <QuoteBanner testimonial={testimonials[0]} />

      {impact ? <FeatureSplit section={impact} imageSide="left" /> : null}

      <CustomOrderBanner section={section("cta")} />

      {page?.sections
        .filter((item) => !PLACED.has(item.key))
        .map((item, index) => <ContentSection key={item.id} section={item} index={index} />)}
    </>
  );
}

async function FabricShowcase({ section, product, locale }: { section: PageSection | undefined; product: ProductDetail | null; locale: string }) {
  const t = await getTranslations("home");
  const title = section?.heading ?? product?.name ?? "";
  const body = section?.body ?? product?.description ?? product?.shortDescription;
  // A second fabric photo: another product photo if there is one, otherwise the Materials photo, so the box is never empty.
  const materials = await getPage("materials", locale);
  const secondImage = product?.images.find((image) => image.path !== section?.imagePath) ?? (materials?.heroImagePath ? { path: materials.heroImagePath, alt: "A roll of woven banana fibre fabric" } : null);
  return (
    <section className="py-16 lg:py-[100px]" aria-labelledby="fabric-heading">
      <div className="container-site grid items-stretch gap-12 lg:grid-cols-[582fr_651fr]">
        <div className="grid grid-cols-2 gap-4">
          <ContentImage
            path={section?.imagePath ?? product?.imagePath}
            alt={section?.imageAlt ?? product?.imageAlt ?? title}
            sizes="(min-width: 1024px) 40vw, 100vw"
            ratio="aspect-[582/327]"
            className="col-span-2 rounded-lg"
          />
          <ContentImage path={secondImage?.path ?? null} alt={secondImage?.alt ?? ""} sizes="(min-width: 1024px) 20vw, 50vw" ratio="aspect-square" className="rounded-lg" />
          <div className="flex aspect-square flex-col justify-between rounded-lg bg-cream p-5 sm:p-6">
            <Leaf className="size-8 text-forest-900" aria-hidden="true" />
            <p className="font-display text-lg leading-[1.15] font-medium text-forest-900 sm:text-[1.6rem]">{t("fabricBadge")}</p>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-8">
          <div className="flex flex-col gap-7">
            <h2 id="fabric-heading" className="heading-2 title-case">
              {title}
            </h2>
            {body ? <p className="max-w-[520px] text-base leading-[1.6] text-ink-600">{body}</p> : null}
            {product ? (
              <dl className="border-t border-fibre-200">
                {product.specifications.map((spec) => (
                  <div key={spec.id} className="flex items-start justify-between gap-6 border-b border-fibre-200 py-4 text-sm leading-[1.6]">
                    <dt className="text-ink-500">{spec.label}</dt>
                    <dd className="text-right font-medium text-ink-950">{spec.value}</dd>
                  </div>
                ))}
                <div className="flex items-start justify-between gap-6 border-b border-fibre-200 py-4 text-sm leading-[1.6]">
                  <dt className="text-ink-500">{t("price")}</dt>
                  <dd className="text-right font-medium text-ink-950">
                    <PriceLabel priceType={product.priceType} price={product.price} currency={product.currency} unit={product.unit} locale={locale} />
                  </dd>
                </div>
              </dl>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-3">
            {product ? (
              <Link href={`/products/${product.slug}`} className={buttonClasses("primary", "md")}>
                {section?.ctaLabel ?? t("orderFabric")}
              </Link>
            ) : null}
            <Link href="/business?type=custom_product#inquiry" className={buttonClasses("outline", "md")}>
              {t("requestCustomisation")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
