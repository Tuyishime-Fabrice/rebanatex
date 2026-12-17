import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/public/empty-state";
import { PageHero } from "@/components/public/page-hero";
import { Pagination } from "@/components/public/pagination";
import { ProductFilters } from "@/components/public/product-filters";
import { ProductGrid } from "@/components/public/product-card";
import { CustomOrderBanner, ValueStrip } from "@/components/public/design-sections";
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
  const filtered = Boolean(q || category || availability);

  return (
    <>
      <ProductFilters actionPath={localizedPath(locale, "/products")} categories={categories} counts={counts} total={result.total} values={{ q, category, availability, sort }} />
      <div className="mt-10" />
      {result.items.length ? (
        <ProductGrid products={result.items} />
      ) : (
        <EmptyState title={filtered ? t("noResults") : t("emptyCatalogue")} description={filtered ? t("noResultsHint") : undefined} />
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
  const [page, home, settings] = await Promise.all([getPage("products", locale), getPage("home", locale), getSiteSettings(locale)]);
  return (
    <>
      <PageHero eyebrow={page?.eyebrow} title={page?.title ?? tNav("shop")} subtitle={page?.subtitle} breadcrumbs={[{ label: tNav("shop") }]} compact />
      <section className="container-site pb-16 lg:pb-24">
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
      <CustomOrderBanner section={home?.sections.find((section) => section.key === "cta")} />
    </>
  );
}
