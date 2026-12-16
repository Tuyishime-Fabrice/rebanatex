import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/public/empty-state";
import { PageHero } from "@/components/public/page-hero";
import { Pagination } from "@/components/public/pagination";
import { ProductFilters } from "@/components/public/product-filters";
import { ProductGrid } from "@/components/public/product-card";
import { AVAILABILITIES, PRODUCTS_PER_PAGE, PRODUCT_SORTS, getProductCategories, listProducts, type Availability, type ProductSort } from "@/lib/content/catalog";
import { getPage } from "@/lib/content/site";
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

  const [categories, result] = await Promise.all([
    getProductCategories(locale),
    listProducts({ locale, search: q, category, availability, sort, page }),
  ]);
  const totalPages = Math.ceil(result.total / PRODUCTS_PER_PAGE);
  const filtered = Boolean(q || category || availability);

  return (
    <>
      <ProductFilters actionPath={localizedPath(locale, "/products")} categories={categories} values={{ q, category, availability, sort }} />
      <p className="mt-6 mb-8 text-sm text-ink-600" role="status" aria-live="polite">
        {t("results", { count: result.total })}
      </p>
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
      <div className="h-24 border-b border-ink-900/10" />
      <ul className="mt-14 grid gap-6 min-[480px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <li key={i} className="space-y-3">
            <div className="aspect-[4/5] animate-pulse bg-fibre-200" />
            <div className="h-4 w-2/3 animate-pulse bg-fibre-200" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function ProductsPage({ params, searchParams }: PageProps<"/[locale]/products">) {
  const { locale } = await params;
  const tNav = await getTranslations("nav");
  const page = await getPage("products", locale);
  return (
    <>
      <PageHero eyebrow={page?.eyebrow} title={page?.title ?? tNav("products")} subtitle={page?.subtitle} breadcrumbs={[{ label: tNav("products") }]} compact />
      <section className="container-site py-12 lg:py-16">
        <Suspense fallback={<ResultsSkeleton />}>
          <Results locale={locale} searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}
