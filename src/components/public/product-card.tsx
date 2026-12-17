import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ContentImage } from "@/components/ui/content-image";
import type { ProductCard as ProductCardData } from "@/lib/content/catalog";
import { cn } from "@/lib/utils";
import { PriceLabel } from "./product-meta";

/** Shop card from the design: tall image, category pill, "View product" bar, name + price, tags. */
export function ProductCard({ product, priority, size = "default" }: { product: ProductCardData; priority?: boolean; size?: "default" | "large" }) {
  const locale = useLocale();
  const t = useTranslations("products");
  return (
    <article className="group relative flex h-full flex-col gap-4">
      <div className="relative overflow-hidden rounded-md bg-fibre-100">
        <ContentImage
          path={product.imagePath}
          alt={product.imageAlt ?? product.name}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          ratio={size === "large" ? "aspect-[411/480]" : "aspect-[4/5]"}
          priority={priority}
          className="transition-transform duration-500 group-hover:scale-[1.03]"
        />
        {product.categoryName ? (
          <span className="absolute top-3.5 left-3.5 rounded-full bg-fibre-50 px-3 py-1.5 text-xs font-medium text-forest-900">{product.categoryName}</span>
        ) : null}
        <span
          aria-hidden="true"
          className="absolute inset-x-3.5 bottom-3.5 flex h-12 items-center justify-center rounded-full bg-forest-900 text-sm font-medium text-cream transition-all duration-300 lg:translate-y-3 lg:opacity-0 lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100 lg:group-hover:translate-y-0 lg:group-hover:opacity-100"
        >
          {t("viewProduct")}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1.5">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="font-display text-[1.375rem] leading-tight font-medium">
            <Link href={`/products/${product.slug}`} className="title-case after:absolute after:inset-0 focus-visible:outline-none">
              {product.name}
            </Link>
          </h3>
          <PriceLabel
            priceType={product.priceType}
            price={product.price}
            currency={product.currency}
            unit={null}
            locale={locale}
            className="shrink-0 text-[0.9375rem] font-medium text-ink-950"
          />
        </div>
        {product.shortDescription ? <p className="line-clamp-2 text-sm leading-[1.6] text-ink-500">{product.shortDescription}</p> : null}
        {product.tags.length ? (
          <ul className="mt-auto flex flex-wrap gap-1.5 pt-1">
            {product.tags.slice(0, 3).map((tag) => (
              <li key={tag} className="tag">
                {tag}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      {/* Visible focus ring for the stretched link. */}
      <span className="pointer-events-none absolute -inset-1.5 rounded-lg ring-forest-900 group-has-[a:focus-visible]:ring-2" aria-hidden="true" />
    </article>
  );
}

export function ProductGrid({ products, columns = 3 }: { products: ProductCardData[]; columns?: 3 | 4 }) {
  return (
    <ul className={cn("grid gap-x-6 gap-y-12 sm:grid-cols-2", columns === 4 ? "xl:grid-cols-4" : "lg:grid-cols-3")}>
      {products.map((product, index) => (
        <li key={product.id}>
          <ProductCard product={product} priority={index < 3} size={columns === 3 ? "large" : "default"} />
        </li>
      ))}
    </ul>
  );
}
