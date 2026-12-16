import { getTranslations } from "next-intl/server";
import { Search } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { buttonClasses } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form-controls";
import { AVAILABILITIES, type ProductCategory, type ProductSort } from "@/lib/content/catalog";
import { AutoSubmit } from "./auto-submit";

interface Props {
  actionPath: string;
  categories: ProductCategory[];
  values: { q?: string; category?: string; availability?: string; sort?: ProductSort };
}

/**
 * Filters are a plain GET form: they work without JavaScript, produce
 * shareable URLs, and auto-submit on change when JavaScript is available.
 */
export async function ProductFilters({ actionPath, categories, values }: Props) {
  const t = await getTranslations("products");
  const hasFilters = Boolean(values.q || values.category || values.availability || (values.sort && values.sort !== "featured"));
  return (
    <form action={actionPath} method="get" role="search" className="grid gap-4 border-b border-ink-900/10 pb-8 md:grid-cols-12 md:items-end" id="product-filters">
      <div className="md:col-span-4">
        <label htmlFor="q" className="mb-1.5 block text-sm font-semibold">
          {t("searchLabel")}
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-500" aria-hidden="true" />
          <Input id="q" name="q" type="search" defaultValue={values.q} placeholder={t("searchPlaceholder")} className="pl-9" maxLength={100} />
        </div>
      </div>
      <div className="md:col-span-3">
        <label htmlFor="category" className="mb-1.5 block text-sm font-semibold">
          {t("category")}
        </label>
        <Select id="category" name="category" defaultValue={values.category ?? ""}>
          <option value="">{t("allCategories")}</option>
          {categories.map((category) => (
            <option key={category.id} value={category.slug}>
              {category.name}
            </option>
          ))}
        </Select>
      </div>
      <div className="md:col-span-2">
        <label htmlFor="availability" className="mb-1.5 block text-sm font-semibold">
          {t("availabilityLabel")}
        </label>
        <Select id="availability" name="availability" defaultValue={values.availability ?? ""}>
          <option value="">{t("anyAvailability")}</option>
          {AVAILABILITIES.map((value) => (
            <option key={value} value={value}>
              {t(`availability.${value}`)}
            </option>
          ))}
        </Select>
      </div>
      <div className="md:col-span-2">
        <label htmlFor="sort" className="mb-1.5 block text-sm font-semibold">
          {t("sortLabel")}
        </label>
        <Select id="sort" name="sort" defaultValue={values.sort ?? "featured"}>
          {(["featured", "newest", "name"] as const).map((value) => (
            <option key={value} value={value}>
              {t(`sort.${value}`)}
            </option>
          ))}
        </Select>
      </div>
      <div className="flex gap-2 md:col-span-1">
        <button type="submit" className={buttonClasses("primary", "md", "w-full")}>
          {t("searchButton")}
        </button>
      </div>
      {hasFilters ? (
        <div className="md:col-span-12">
          <Link href={actionPath} className="text-sm font-semibold text-forest-700 underline underline-offset-4">
            {t("clear")}
          </Link>
        </div>
      ) : null}
      <AutoSubmit formId="product-filters" />
    </form>
  );
}
