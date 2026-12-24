import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { MessageCircle, Plus } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { TextLink } from "@/components/ui/action-link";
import { ProcessPhases } from "@/components/public/design-sections";
import { ProductPurchase } from "@/components/public/product-purchase";
import { getProcessSteps } from "@/lib/content/company";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { ProductGrid } from "@/components/public/product-card";
import { ProductGallery } from "@/components/public/product-gallery";
import { PriceLabel } from "@/components/public/product-meta";
import { buttonClasses } from "@/components/ui/button";
import { RichText } from "@/components/ui/rich-text";
import { getProduct, getRelatedProducts } from "@/lib/content/catalog";
import { getSiteSettings } from "@/lib/content/site";
import { absoluteUrl, buildMetadata, jsonLd, localizedPath } from "@/lib/seo";
import { publicStorageUrl } from "@/lib/storage";
import { whatsappLink } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/products/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = await getProduct(slug, locale);
  if (!product) return { title: "Not found", robots: { index: false } };
  return buildMetadata({
    locale,
    path: `/products/${product.slug}`,
    title: product.metaTitle ?? product.name,
    description: product.metaDescription ?? product.shortDescription,
    imagePath: product.images[0]?.path ?? product.imagePath,
  });
}

async function ProductDetails({ params }: Pick<PageProps<"/[locale]/products/[slug]">, "params">) {
  const { locale, slug } = await params;
  const [product, settings] = await Promise.all([getProduct(slug, locale), getSiteSettings(locale)]);
  if (!product) notFound();
  const t = await getTranslations("products");
  const tNav = await getTranslations("nav");
  const tCommon = await getTranslations("common");
  const [related, steps] = await Promise.all([getRelatedProducts(product, locale), getProcessSteps(locale)]);

  const facts: { label: string; value: string }[] = [];
  if (product.material) facts.push({ label: t("material"), value: product.material });
  if (product.sku) facts.push({ label: t("sku"), value: product.sku });
  if (product.minOrderQuantity) facts.push({ label: t("minOrder"), value: `${product.minOrderQuantity}${product.unit ? ` ${product.unit}` : ""}` });
  if (product.leadTimeDays) facts.push({ label: t("leadTime"), value: t("leadTimeDays", { days: product.leadTimeDays }) });

  const productUrl = absoluteUrl(localizedPath(locale, `/products/${product.slug}`));
  const structured = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription ?? undefined,
    sku: product.sku ?? undefined,
    material: product.material ?? undefined,
    category: product.categoryName ?? undefined,
    url: productUrl,
    image: product.images.map((image) => publicStorageUrl(image.path)).filter(Boolean),
    brand: { "@type": "Brand", name: "RE-BANATEX" },
    ...(product.priceType !== "on_request" && product.price !== null
      ? {
          offers: {
            "@type": "Offer",
            price: product.price,
            priceCurrency: product.currency,
            url: productUrl,
            ...(product.availability === "made_to_order"
              ? {}
              : { availability: product.availability === "out_of_stock" ? "https://schema.org/OutOfStock" : "https://schema.org/InStock" }),
          },
        }
      : {}),
  };

  const contactEmail = settings.salesEmail ?? settings.contactEmail;
  // "made_to_order" is the database default, so it is only shown once stock information is confirmed
  // (in stock, limited or out of stock), never assumed.
  const status = [
    product.availability !== "made_to_order" ? t(`availability.${product.availability}`) : null,
    product.leadTimeDays ? t("leadTimeText", { days: product.leadTimeDays }) : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const details: { label: string; value: string }[] = [
    ...product.specifications.map((spec) => ({ label: spec.label, value: spec.value })),
    ...facts.filter((fact) => fact.label !== t("material")),
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured) }} />
      <article>
        <div className="container-site pt-8 pb-16 lg:pb-[102px]">
          <Breadcrumbs
            items={[
              { label: tNav("shop"), href: "/products" },
              ...(product.categorySlug && product.categoryName ? [{ label: product.categoryName, href: `/products?category=${product.categorySlug}` }] : []),
              { label: product.name },
            ]}
          />
          <div className="mt-7 grid gap-10 lg:grid-cols-[627fr_509fr] lg:gap-16 [&>*]:min-w-0">
            <ProductGallery images={product.images} productName={product.name} label={product.categoryName} />
            <div className="flex flex-col gap-7">
              <div className="flex flex-col gap-3.5">
                <h1 className="heading-2 title-case">{product.name}</h1>
                <PriceLabel
                  priceType={product.priceType}
                  price={product.price}
                  currency={product.currency}
                  unit={product.unit}
                  locale={locale}
                  className="font-display text-[1.375rem] font-medium text-ink-950"
                />
              </div>
              {product.shortDescription || product.description ? (
                <div className="text-base leading-[1.6] text-ink-600">
                  {product.description ? <RichText content={product.description} /> : <p>{product.shortDescription}</p>}
                </div>
              ) : null}
              {product.highlights.length ? (
                <ul className="flex flex-wrap gap-2" aria-label={t("details")}>
                  {product.highlights.map((item) => (
                    <li key={item} className="chip">
                      {item}
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="flex flex-col gap-3 border-t border-fibre-200 pt-6">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-sm font-medium text-ink-950">{t("quantity")}</p>
                  <p className="text-[0.8125rem] text-ink-500">{status}</p>
                </div>
                <ProductPurchase
                  productId={product.id}
                  productName={product.name}
                  priceType={product.priceType}
                  price={product.price}
                  currency={product.currency}
                  minQuantity={product.minOrderQuantity}
                />
                <a href="#inquiry" className={buttonClasses("outline", "lg", "w-full")}>
                  {product.priceType === "on_request" || product.price === null ? t("askPrice") : t("contactToOrder")}
                </a>
                {settings.whatsappNumber ? (
                  <a
                    href={whatsappLink(settings.whatsappNumber, `${product.name}: ${productUrl}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonClasses("ghost", "md", "w-full")}
                  >
                    <MessageCircle className="size-4" aria-hidden="true" />
                    {tCommon("chatOnWhatsapp")}
                  </a>
                ) : null}
                {contactEmail || settings.phone ? (
                  <p className="text-right text-[0.8125rem] text-ink-500">
                    {t("questions")}{" "}
                    {contactEmail ? (
                      <a href={`mailto:${contactEmail}`} className="text-forest-900 hover:underline">
                        {contactEmail}
                      </a>
                    ) : null}
                    {contactEmail && settings.phone ? " · " : null}
                    {settings.phone ? (
                      <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="text-forest-900 hover:underline">
                        {settings.phone}
                      </a>
                    ) : null}
                  </p>
                ) : null}
              </div>
              <div className="border-t border-fibre-200">
                {product.material || product.careInstructions ? (
                  <Disclosure title={t("materialsCare")} open>
                    {product.material ? <p>{product.material}</p> : null}
                    {product.careInstructions ? <RichText content={product.careInstructions} className="mt-3" /> : null}
                  </Disclosure>
                ) : null}
                {details.length ? (
                  <Disclosure title={t("detailsDimensions")}>
                    <dl>
                      {details.map((item) => (
                        <div key={item.label} className="flex justify-between gap-6 border-b border-fibre-200 py-2.5 last:border-0">
                          <dt className="text-ink-500">{item.label}</dt>
                          <dd className="text-right font-medium text-ink-950">{item.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </Disclosure>
                ) : null}
                <Disclosure title={t("impact")}>
                  <p>{t("impactText")}</p>
                </Disclosure>
                {settings.deliveryNote ? (
                  <Disclosure title={t("delivery")}>
                    <p className="whitespace-pre-line">{settings.deliveryNote}</p>
                  </Disclosure>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </article>

      <ProcessPhases
        steps={steps.slice(0, 4)}
        title={t("lifeTitle")}
        variant="timeline"
        action={
          <Link href="/process" className={buttonClasses("light", "md", "self-start lg:self-auto")}>
            {t("exploreProcess")}
          </Link>
        }
      />

      <section id="inquiry" className="scroll-mt-28 border-b border-fibre-200 py-16 lg:py-20" aria-labelledby="inquiry-heading">
        <div className="container-site grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="inquiry-heading" className="heading-3 title-case">
              {t("askQuestion")}
            </h2>
            <p className="mt-3 text-base text-ink-600">{product.name}</p>
          </div>
          <div className="lg:col-span-8">
            <InquiryForm variant="product" productId={product.id} productName={product.name} sourcePath={`/products/${product.slug}`} />
          </div>
        </div>
      </section>

      {related.length ? (
        <section className="container-site pt-16 pb-20 lg:pt-20 lg:pb-[115px]" aria-labelledby="related-heading">
          <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <h2 id="related-heading" className="heading-2 title-case">
              {t("alsoLike")}
            </h2>
            <TextLink href="/products">{tNav("viewAllProducts")}</TextLink>
          </div>
          <ProductGrid products={related.slice(0, 3)} />
        </section>
      ) : null}
    </>
  );
}

function Disclosure({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details className="group border-b border-fibre-200" open={open}>
      <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 font-medium text-ink-950 [&::-webkit-details-marker]:hidden">
        {title}
        <Plus className="size-[18px] shrink-0 transition-transform duration-200 group-open:rotate-45" aria-hidden="true" />
      </summary>
      <div className="max-w-[520px] pb-5 text-[0.9375rem] leading-[1.6] text-ink-600">{children}</div>
    </details>
  );
}

function ProductSkeleton() {
  return (
    <div className="container-site grid gap-10 py-16 lg:grid-cols-2" aria-hidden="true">
      <div className="aspect-square animate-pulse rounded-lg bg-fibre-100" />
      <div className="space-y-4">
        <div className="h-10 w-3/4 animate-pulse bg-fibre-200" />
        <div className="h-5 w-1/3 animate-pulse bg-fibre-200" />
        <div className="h-24 animate-pulse bg-fibre-200" />
      </div>
    </div>
  );
}

export default function ProductPage({ params }: PageProps<"/[locale]/products/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductDetails params={params} />
    </Suspense>
  );
}
