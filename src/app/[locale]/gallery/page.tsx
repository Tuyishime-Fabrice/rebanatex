import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/public/empty-state";
import { GalleryGrid } from "@/components/public/gallery-grid";
import { PageHero } from "@/components/public/page-hero";
import { Link } from "@/i18n/navigation";
import { GALLERY_CATEGORIES, getGalleryItems, type GalleryCategory } from "@/lib/content/company";
import { getPage } from "@/lib/content/site";
import { cmsPageMetadata } from "@/lib/page-metadata";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/gallery">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "nav" });
  return cmsPageMetadata("gallery", locale, "/gallery", t("gallery"));
}

async function Gallery({ locale, searchParams }: { locale: string; searchParams: PageProps<"/[locale]/gallery">["searchParams"] }) {
  const t = await getTranslations("gallery");
  const raw = (await searchParams).category;
  const category = typeof raw === "string" && GALLERY_CATEGORIES.includes(raw as GalleryCategory) ? (raw as GalleryCategory) : undefined;
  const items = await getGalleryItems(locale, { category });
  const chip = "inline-flex h-10 items-center rounded-full border px-4 text-sm font-semibold transition-colors";
  return (
    <>
      <nav aria-label={t("filterLabel")} className="mb-10">
        <ul className="flex flex-wrap gap-2">
          <li>
            <Link href="/gallery" aria-current={!category ? "page" : undefined} className={cn(chip, !category ? "border-ink-900 bg-ink-900 text-fibre-50" : "border-ink-300 hover:border-ink-900")}>
              {t("all")}
            </Link>
          </li>
          {GALLERY_CATEGORIES.map((value) => (
            <li key={value}>
              <Link
                href={`/gallery?category=${value}`}
                aria-current={category === value ? "page" : undefined}
                className={cn(chip, category === value ? "border-ink-900 bg-ink-900 text-fibre-50" : "border-ink-300 hover:border-ink-900")}
              >
                {t(`categories.${value}`)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {items.length ? <GalleryGrid items={items} /> : <EmptyState title={t("empty")} />}
    </>
  );
}

export default async function GalleryPage({ params, searchParams }: PageProps<"/[locale]/gallery">) {
  const { locale } = await params;
  const tNav = await getTranslations("nav");
  const page = await getPage("gallery", locale);
  return (
    <>
      <PageHero eyebrow={page?.eyebrow} title={page?.title ?? tNav("gallery")} subtitle={page?.subtitle} breadcrumbs={[{ label: tNav("gallery") }]} compact />
      <section className="container-site py-12 lg:py-16">
        <Suspense fallback={<div className="h-96 animate-pulse bg-fibre-200" aria-hidden="true" />}>
          <Gallery locale={locale} searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}
