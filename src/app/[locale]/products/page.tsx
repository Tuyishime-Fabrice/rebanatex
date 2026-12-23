import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/public/empty-state";
import { buttonClasses } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { Pagination } from "@/components/public/pagination";
import { ProductFilters } from "@/components/public/product-filters";
import { ProductSearchFocus } from "@/components/public/product-search-focus";
import { ProductGrid } from "@/components/public/product-card";
import { CustomOrderFeature, SplitHero, ValueStrip } from "@/components/public/design-sections";
import { AVAILABILITIES, PRODUCTS_PER_PAGE, PRODUCT_SORTS, getCategoryCounts, getProductCategories, listProducts, type Availability, type ProductSort } from "@/lib/content/catalog";
import { getPage, getSiteSettings } from "@/lib/content/site";
import { cmsPageMetadata } from "@/lib/page-metadata";
import { localizedPath } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/products">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "nav" });
  return cmsPageMetadata("products", locale, "/products", t("products"));
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

async function Results({ locale, searchParams }: { locale: string; searchParams: PageProps<"/[locale]/products">["searchParams"] }) {
  const t = await getTranslations("products");
  const raw = await searchParams;
  const q = first(raw.q)?.trim().slice(0, 100) || undefined;
  const category = first(raw.category) || undefined;
  const availabilityRaw = first(raw.availability);
  const availability = AVAILABILITIES.includes(availabilityRaw as Availability) ? (availabilityRaw as Availability) : undefined;
  const sortRaw = first(raw.sort);
  const sort = PRODUCT_SORTS.includes(sortRaw as ProductSort) ? (sortRaw as ProductSort) : undefined;
  const page = Math.max(1, Math.min(500, Number.parseInt(first(raw.page) ?? "1", 10) || 1));

  const [categories, counts, result] = await Promise.all([
    getProductCategories(locale),
    getCategoryCounts(),
    listProducts({ locale, search: q, category, availability, sort, page }),
  ]);
  const totalPages = Math.ceil(result.total / PRODUCTS_PER_PAGE);

  return (
    <>
      <ProductSearchFocus />
      <ProductFilters actionPath={localizedPath(locale, "/products")} categories={categories} counts={counts} total={result.total} values={{ q, category, availability, sort }} />
      <div className="mt-10" />
      {result.items.length ? (
        <ProductGrid products={result.items} />
      ) : (
        q || availability ? (
          <EmptyState title={t("noResults")} description={t("noResultsHint")} />
        ) : category ? (
          <EmptyState
            title={t("emptyCategory")}
            description={t("emptyCategoryHint")}
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Link href="/products" className={buttonClasses("outline", "md")}>
                  {t("viewAll")}
                </Link>
                <Link href="/business?type=custom_product#inquiry" className={buttonClasses("primary", "md")}>
                  {t("askUs")}
                </Link>
              </div>
            }
          />
        ) : (
          <EmptyState title={t("emptyCatalogue")} />
        )
      )}
      <Pagination page={page} totalPages={totalPages} pathname="/products" query={{ q, category, availability, sort }} />
    </>
  );
}

function ResultsSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="h-28 border-b border-fibre-200" />
      <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <li key={i} className="space-y-3">
            <div className="aspect-[411/480] animate-pulse rounded-md bg-fibre-100" />
            <div className="h-5 w-2/3 animate-pulse rounded-full bg-fibre-100" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function ProductsPage({ params, searchParams }: PageProps<"/[locale]/products">) {
  const { locale } = await params;
  const tNav = await getTranslations("nav");
  const tValues = await getTranslations("values");
  const [page, settings] = await Promise.all([getPage("products", locale), getSiteSettings(locale)]);
  return (
    <>
      <SplitHero title={page?.title ?? tNav("shop")} subtitle={page?.subtitle} breadcrumbs={<Breadcrumbs items={[{ label: tNav("shop") }]} />} className="pb-0" />
      <section className="container-site pt-10 pb-[60px]">
        <Suspense fallback={<ResultsSkeleton />}>
          <Results locale={locale} searchParams={searchParams} />
        </Suspense>
      </section>
      <ValueStrip
        items={[
          { icon: "leaf", title: tValues("biodegradableTitle"), text: tValues("biodegradableText") },
          { icon: "hand-heart", title: tValues("handwovenTitle"), text: tValues("handwovenText") },
          { icon: "truck", title: tValues("deliveryTitle"), text: settings.deliveryNote },
          { icon: "palette", title: tValues("customTitle"), text: tValues("customText") },
        ]}
      />
      <CustomOrderFeature
        section={page?.sections.find((section) => section.key === "custom")}
        secondImage={{ path: "/images/process-hero.webp", alt: "Finished banana fibre bags stacked in the RE-BANATEX workshop" }}
      />
    </>
  );
}
