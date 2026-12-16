import { Link } from "@/i18n/navigation";
import { ContentImage } from "@/components/ui/content-image";
import type { PostSummary } from "@/lib/content/news";
import { formatDate } from "@/lib/utils";

export function PostCard({ post, locale, showExcerpt = false }: { post: PostSummary; locale: string; showExcerpt?: boolean }) {
  return (
    <article className="group relative">
      <ContentImage path={post.coverImagePath} alt={post.coverImageAlt ?? post.title} sizes="(min-width: 768px) 33vw, 100vw" ratio="aspect-[3/2]" />
      <p className="mt-4 text-sm text-ink-500">
        <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, locale)}</time>
      </p>
      <h3 className="mt-1 text-xl leading-snug">
        <Link href={`/news/${post.slug}`} className="after:absolute after:inset-0 group-hover:text-forest-700">
          {post.title}
        </Link>
      </h3>
      {showExcerpt && post.excerpt ? <p className="mt-2 text-ink-600">{post.excerpt}</p> : null}
    </article>
  );
}

export function PostGrid({ posts, locale, showExcerpt }: { posts: PostSummary[]; locale: string; showExcerpt?: boolean }) {
  return (
    <ul className="grid gap-x-8 gap-y-12 md:grid-cols-3">
      {posts.map((post) => (
        <li key={post.id}>
          <PostCard post={post} locale={locale} showExcerpt={showExcerpt} />
        </li>
      ))}
    </ul>
  );
}
