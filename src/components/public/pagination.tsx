import { getTranslations } from "next-intl/server";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** Server-rendered pagination that preserves the current filters. */
export async function Pagination({ page, totalPages, pathname, query }: { page: number; totalPages: number; pathname: string; query: Record<string, string | undefined> }) {
  if (totalPages <= 1) return null;
  const t = await getTranslations("common");
  const tA11y = await getTranslations("a11y");
  const href = (target: number) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) if (value) params.set(key, value);
    if (target > 1) params.set("page", String(target));
    else params.delete("page");
    const qs = params.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };
  const linkClass = "inline-flex h-10 items-center gap-1.5 rounded-sm border border-ink-300 px-3.5 text-sm font-semibold hover:border-ink-900";
  return (
    <nav aria-label={tA11y("pagination")} className="mt-12 flex items-center justify-between gap-4">
      {page > 1 ? (
        <Link href={href(page - 1)} className={linkClass} rel="prev">
          <ChevronLeft className="size-4" aria-hidden="true" />
          {t("previous")}
        </Link>
      ) : (
        <span />
      )}
      <p className="text-sm text-ink-600">{t("pageOf", { page, total: totalPages })}</p>
      {page < totalPages ? (
        <Link href={href(page + 1)} className={cn(linkClass)} rel="next">
          {t("next")}
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
