import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { ContentImage } from "@/components/ui/content-image";
import { RichText } from "@/components/ui/rich-text";
import { Link } from "@/i18n/navigation";
import { getPost } from "@/lib/content/news";
import { absoluteUrl, buildMetadata, jsonLd, localizedPath } from "@/lib/seo";
import { publicStorageUrl } from "@/lib/storage";
import { formatDate } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/news/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await getPost(slug, locale);
  if (!post) return { title: "Not found", robots: { index: false } };
  return buildMetadata({
    locale,
    path: `/news/${post.slug}`,
    title: post.metaTitle ?? post.title,
    description: post.metaDescription ?? post.excerpt,
    imagePath: post.coverImagePath,
    type: "article",
    publishedTime: post.publishedAt,
  });
}

async function Article({ params }: Pick<PageProps<"/[locale]/news/[slug]">, "params">) {
  const { locale, slug } = await params;
  const post = await getPost(slug, locale);
  if (!post) notFound();
  const t = await getTranslations("news");
  const tNav = await getTranslations("nav");
  const image = publicStorageUrl(post.coverImagePath);
  const structured = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: post.title,
    description: post.excerpt ?? undefined,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    image: image ? [image] : undefined,
    mainEntityOfPage: absoluteUrl(localizedPath(locale, `/news/${post.slug}`)),
    publisher: { "@type": "Organization", name: "RE-BANATEX" },
  };
  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured) }} />
      <header className="container-site max-w-4xl pt-10 pb-10">
        <Breadcrumbs items={[{ label: tNav("news"), href: "/news" }, { label: post.title }]} className="mb-8" />
        <p className="text-sm text-ink-500">
          {t.rich("publishedOn", { date: () => <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, locale)}</time> })}
        </p>
        <h1 className="mt-3 text-4xl leading-tight sm:text-5xl">{post.title}</h1>
        {post.excerpt ? <p className="mt-5 text-xl leading-relaxed text-ink-600">{post.excerpt}</p> : null}
      </header>
      {post.coverImagePath ? (
        <div className="container-site max-w-5xl">
          <ContentImage path={post.coverImagePath} alt={post.coverImageAlt ?? post.title} sizes="(min-width: 1024px) 64rem, 100vw" ratio="aspect-[16/9]" priority />
        </div>
      ) : null}
      <div className="container-site max-w-3xl py-12 lg:py-16">
        <RichText content={post.body} className="text-lg" />
        <Link href="/news" className="mt-12 inline-flex items-center gap-2 font-semibold text-forest-700">
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t("backToNews")}
        </Link>
      </div>
    </article>
  );
}

export default function PostPage({ params }: PageProps<"/[locale]/news/[slug]">) {
  return (
    <Suspense fallback={<div className="container-site h-96 py-16" aria-hidden="true"><div className="h-full animate-pulse bg-fibre-200" /></div>}>
      <Article params={params} />
    </Suspense>
  );
}
