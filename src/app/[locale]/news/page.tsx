import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/public/empty-state";
import { PageHero } from "@/components/public/page-hero";
import { Pagination } from "@/components/public/pagination";
import { PostGrid } from "@/components/public/post-card";
import { POSTS_PER_PAGE, listPosts } from "@/lib/content/news";
import { getPage } from "@/lib/content/site";
import { cmsPageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/news">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "nav" });
  return cmsPageMetadata("news", locale, "/news", t("news"));
}

async function PostList({ locale, searchParams }: { locale: string; searchParams: PageProps<"/[locale]/news">["searchParams"] }) {
  const t = await getTranslations("news");
  const raw = (await searchParams).page;
  const page = Math.max(1, Math.min(500, Number.parseInt(typeof raw === "string" ? raw : "1", 10) || 1));
  const { items, total } = await listPosts(locale, page);
  if (!items.length) return <EmptyState title={t("empty")} />;
  return (
    <>
      <PostGrid posts={items} locale={locale} showExcerpt />
      <Pagination page={page} totalPages={Math.ceil(total / POSTS_PER_PAGE)} pathname="/news" query={{}} />
    </>
  );
}

export default async function NewsPage({ params, searchParams }: PageProps<"/[locale]/news">) {
  const { locale } = await params;
  const tNav = await getTranslations("nav");
  const page = await getPage("news", locale);
  return (
    <>
      <PageHero eyebrow={page?.eyebrow} title={page?.title ?? tNav("news")} subtitle={page?.subtitle} breadcrumbs={[{ label: tNav("news") }]} compact />
      <section className="container-site py-12 lg:py-16">
        <Suspense fallback={<div className="h-96 animate-pulse bg-fibre-200" aria-hidden="true" />}>
          <PostList locale={locale} searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}
