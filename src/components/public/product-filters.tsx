import { getTranslations } from "next-intl/server";
import { ChevronDown, Search } from "lucide-react";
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
    <div className="flex flex-col gap-4 border-y border-fibre-200 py-4 xl:flex-row xl:items-center xl:justify-between">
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
                      "inline-flex h-11 items-center gap-2 rounded-full border px-[18px] text-sm font-medium transition-colors",
                      active ? "border-forest-900 bg-forest-900 text-cream" : "border-fibre-300 text-ink-950 hover:border-forest-900",
                    )}
                  >
                    {chip.name}
                    <span className="text-xs opacity-70">{chip.count}</span>
                  </Link>
                </li>
              );
            })}
        </ul>
      </nav>
      <form action={actionPath} method="get" role="search" id="product-filters" className="flex flex-wrap items-center gap-x-4 gap-y-3">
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
        <label className="relative block">
          <span className="sr-only">{t("searchLabel")}</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-3.5 -translate-y-1/2 text-ink-500" aria-hidden="true" />
          <input
            id="product-search"
            name="q"
            // Clears the sticky header (and the toolbar row above on small screens) when scrolled to.
            style={{ scrollMarginTop: "7rem" }}
            type="search"
            defaultValue={values.q}
            placeholder={t("searchPlaceholder")}
            maxLength={100}
            className="h-11 w-52 rounded-full border border-fibre-300 bg-transparent pr-4 pl-9 text-sm font-medium text-ink-950 placeholder:font-normal placeholder:text-ink-500 focus:border-forest-900 focus:outline-none"
          />
        </label>
        <label className="relative inline-flex h-11 items-center rounded-full border border-fibre-300 pr-9 pl-4 text-sm font-medium text-ink-950">
          <span>{t("sortShort")}:&nbsp;</span>
          <select name="sort" defaultValue={values.sort ?? "featured"} className="cursor-pointer appearance-none bg-transparent py-2 font-medium focus:outline-none" aria-label={t("sortLabel")}>
            {(["featured", "newest", "name"] as const).map((value) => (
              <option key={value} value={value}>
                {t(`sort.${value}`)}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-4 size-3.5" aria-hidden="true" />
        </label>
        <button type="submit" className="sr-only focus:not-sr-only focus:rounded-full focus:bg-forest-900 focus:px-4 focus:py-2 focus:text-cream">
          {t("searchButton")}
        </button>
        <AutoSubmit formId="product-filters" />
      </form>
    </div>
  );
}
