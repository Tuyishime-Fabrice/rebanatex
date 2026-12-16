import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { MessageCircle } from "lucide-react";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { AddToQuoteButton } from "@/components/public/add-to-quote";
import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { ProductGrid } from "@/components/public/product-card";
import { ProductGallery } from "@/components/public/product-gallery";
import { AvailabilityBadge, PriceLabel } from "@/components/public/product-meta";
import { buttonClasses } from "@/components/ui/button";
import { RichText } from "@/components/ui/rich-text";
import { SectionHeading } from "@/components/ui/section-heading";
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
  const related = await getRelatedProducts(product, locale);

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
            availability:
              product.availability === "out_of_stock" ? "https://schema.org/OutOfStock" : product.availability === "made_to_order" ? "https://schema.org/PreOrder" : "https://schema.org/InStock",
          },
        }
      : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured) }} />
      <div className="container-site pt-8">
        <Breadcrumbs
          items={[
            { label: tNav("products"), href: "/products" },
            ...(product.categorySlug && product.categoryName ? [{ label: product.categoryName, href: `/products?category=${product.categorySlug}` }] : []),
            { label: product.name },
          ]}
        />
      </div>
      <article className="container-site grid gap-10 py-10 lg:grid-cols-2 lg:gap-16 lg:py-14">
        <ProductGallery images={product.images} productName={product.name} />
        <div>
          {product.categoryName ? <p className="eyebrow mb-3">{product.categoryName}</p> : null}
          <h1 className="text-4xl leading-tight sm:text-5xl">{product.name}</h1>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <PriceLabel priceType={product.priceType} price={product.price} currency={product.currency} unit={product.unit} locale={locale} className="text-xl font-semibold" />
            <AvailabilityBadge availability={product.availability} />
          </div>
          {product.shortDescription ? <p className="mt-6 text-lg leading-relaxed text-ink-700">{product.shortDescription}</p> : null}
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#inquiry" className={buttonClasses("primary", "lg")}>
              {t("requestQuote")}
            </a>
            <AddToQuoteButton productId={product.id} size="lg" />
            {settings.whatsappNumber ? (
              <a
                href={whatsappLink(settings.whatsappNumber, `${product.name} — ${productUrl}`)}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses("ghost", "lg")}
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                {tCommon("chatOnWhatsapp")}
              </a>
            ) : null}
          </div>
          {facts.length ? (
            <dl className="mt-10 grid grid-cols-2 gap-px border border-ink-900/10 bg-ink-900/10">
              {facts.map((fact) => (
                <div key={fact.label} className="bg-fibre-50 p-4">
                  <dt className="text-xs font-semibold tracking-wide text-ink-500 uppercase">{fact.label}</dt>
                  <dd className="mt-1 font-medium">{fact.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {product.description ? (
            <section className="mt-10" aria-labelledby="details-heading">
              <h2 id="details-heading" className="mb-4 text-2xl">
                {t("details")}
              </h2>
              <RichText content={product.description} />
            </section>
          ) : null}
          {product.specifications.length ? (
            <section className="mt-10" aria-labelledby="specs-heading">
              <h2 id="specs-heading" className="mb-4 text-2xl">
                {t("specifications")}
              </h2>
              <table className="w-full text-left text-sm">
                <tbody>
                  {product.specifications.map((spec) => (
                    <tr key={spec.id} className="border-b border-ink-900/10">
                      <th scope="row" className="w-2/5 py-3 pr-4 font-semibold">
                        {spec.label}
                      </th>
                      <td className="py-3 text-ink-700">{spec.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          ) : null}
          {product.careInstructions ? (
            <section className="mt-10" aria-labelledby="care-heading">
              <h2 id="care-heading" className="mb-4 text-2xl">
                {t("care")}
              </h2>
              <RichText content={product.careInstructions} />
            </section>
          ) : null}
        </div>
      </article>

      <section id="inquiry" className="scroll-mt-24 border-t border-ink-900/10 bg-fibre-100 py-16 lg:py-20" aria-labelledby="inquiry-heading">
        <div className="container-site grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading id="inquiry-heading" title={t("askQuestion")} lead={product.name} />
          </div>
          <div className="lg:col-span-8">
            <InquiryForm variant="product" productId={product.id} productName={product.name} sourcePath={`/products/${product.slug}`} />
          </div>
        </div>
      </section>

      {related.length ? (
        <section className="container-site py-16 lg:py-20" aria-labelledby="related-heading">
          <SectionHeading id="related-heading" title={t("related")} className="mb-10" />
          <ProductGrid products={related} />
        </section>
      ) : null}
    </>
  );
}

function ProductSkeleton() {
  return (
    <div className="container-site grid gap-10 py-16 lg:grid-cols-2" aria-hidden="true">
      <div className="aspect-[4/5] animate-pulse bg-fibre-200" />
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
