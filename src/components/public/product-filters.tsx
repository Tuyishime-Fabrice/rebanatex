import { getTranslations } from "next-intl/server";
import { Search } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { type ProductCategory, type ProductSort } from "@/lib/content/catalog";
import { cn } from "@/lib/utils";
import { AutoSubmit } from "./auto-submit";

interface Props {
  actionPath: string;
  categories: ProductCategory[];
  counts: Record<string, number>;
  total: number;
  values: { q?: string; category?: string; availability?: string; sort?: ProductSort };
}

function href(values: Props["values"], patch: Partial<Props["values"]>) {
  const next = { ...values, ...patch };
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(next)) if (value && !(key === "sort" && value === "featured")) params.set(key, value);
  const query = params.toString();
  return query ? `/products?${query}` : "/products";
}

/**
 * Shop toolbar from the design: category chips with counts, plus search and
 * sort. Chips are links and the search/sort form is a plain GET form, so all
 * filtering works without JavaScript and produces shareable URLs.
 */
export async function ProductFilters({ actionPath, categories, counts, total, values }: Props) {
  const t = await getTranslations("products");
  const allCount = Object.values(counts).reduce((sum, value) => sum + value, 0);
  const chips = [{ slug: undefined as string | undefined, name: t("all"), count: allCount }, ...categories.map((c) => ({ slug: c.slug, name: c.name, count: counts[c.slug] ?? 0 }))];
  return (
    <div className="flex flex-col gap-6 border-b border-fibre-200 pb-6">
      <nav aria-label={t("category")}>
        <ul className="flex flex-wrap gap-2">
          {chips
            .filter((chip) => !chip.slug || chip.count > 0 || values.category === chip.slug)
            .map((chip) => {
              const active = (values.category ?? undefined) === chip.slug;
              return (
                <li key={chip.slug ?? "all"}>
                  <Link
                    href={href(values, { category: chip.slug, q: values.q })}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors",
                      active ? "border-forest-900 bg-forest-900 text-cream" : "border-fibre-300 text-forest-900 hover:border-forest-900",
                    )}
                  >
                    {chip.name}
                    <span className={cn("text-xs", active ? "text-sprout" : "text-ink-500")}>{chip.count}</span>
                  </Link>
                </li>
              );
            })}
        </ul>
      </nav>
      <form action={actionPath} method="get" role="search" id="product-filters" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {values.category ? <input type="hidden" name="category" value={values.category} /> : null}
        {values.availability ? <input type="hidden" name="availability" value={values.availability} /> : null}
        <p className="text-sm text-ink-500" role="status" aria-live="polite">
          {t("results", { count: total })}
          {values.q ? (
            <>
              {" · "}
              <Link href={href(values, { q: undefined })} className="font-medium text-forest-900 underline underline-offset-4">
                {t("clear")}
              </Link>
            </>
          ) : null}
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative block">
            <span className="sr-only">{t("searchLabel")}</span>
            <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink-500" aria-hidden="true" />
            <input
              id="product-search"
              name="q"
              type="search"
              defaultValue={values.q}
              placeholder={t("searchPlaceholder")}
              maxLength={100}
              className="h-11 w-full rounded-full border border-fibre-300 bg-white pr-4 pl-10 text-sm placeholder:text-ink-500 focus:border-forest-900 focus:outline-none sm:w-64"
            />
          </label>
          <label className="inline-flex h-11 items-center gap-1 rounded-full border border-fibre-300 bg-white pr-2 pl-4 text-sm">
            <span className="text-ink-500">{t("sortLabel")}:</span>
            <select name="sort" defaultValue={values.sort ?? "featured"} className="cursor-pointer appearance-none bg-transparent py-2 pr-1 font-medium text-forest-900 focus:outline-none">
              {(["featured", "newest", "name"] as const).map((value) => (
                <option key={value} value={value}>
                  {t(`sort.${value}`)}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="sr-only focus:not-sr-only focus:rounded-full focus:bg-forest-900 focus:px-4 focus:py-2 focus:text-cream">
            {t("searchButton")}
          </button>
        </div>
        <AutoSubmit formId="product-filters" />
      </form>
    </div>
  );
}
