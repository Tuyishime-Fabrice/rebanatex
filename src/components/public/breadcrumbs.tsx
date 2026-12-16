import { getLocale, getTranslations } from "next-intl/server";
import { ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { absoluteUrl, jsonLd, localizedPath } from "@/lib/seo";

export interface Crumb {
  label: string;
  href?: string;
}

/** Visible breadcrumb trail plus BreadcrumbList structured data. */
export async function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  const locale = await getLocale();
  const t = await getTranslations("a11y");
  const tNav = await getTranslations("nav");
  const all: Crumb[] = [{ label: tNav("home"), href: "/" }, ...items];
  const structured = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.label,
      ...(crumb.href ? { item: absoluteUrl(localizedPath(locale, crumb.href)) } : {}),
    })),
  };
  return (
    <nav aria-label={t("breadcrumb")} className={className}>
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ink-500">
        {all.map((crumb, index) => (
          <li key={index} className="flex items-center gap-1.5">
            {index > 0 ? <ChevronRight className="size-3.5 text-ink-300" aria-hidden="true" /> : null}
            {crumb.href && index < all.length - 1 ? (
              <Link href={crumb.href} className="hover:text-ink-900 hover:underline">
                {crumb.label}
              </Link>
            ) : (
              <span aria-current={index === all.length - 1 ? "page" : undefined} className={cn(index === all.length - 1 && "text-ink-700")}>
                {crumb.label}
              </span>
            )}
          </li>
        ))}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured) }} />
    </nav>
  );
}
