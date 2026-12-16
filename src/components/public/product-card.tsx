import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ContentImage } from "@/components/ui/content-image";
import type { ProductCard as ProductCardData } from "@/lib/content/catalog";
import { AvailabilityBadge, PriceLabel } from "./product-meta";

export function ProductCard({ product, priority }: { product: ProductCardData; priority?: boolean }) {
  const locale = useLocale();
  return (
    <article className="group relative flex flex-col">
      <ContentImage
        path={product.imagePath}
        alt={product.imageAlt ?? product.name}
        sizes="(min-width: 1280px) 22vw, (min-width: 768px) 33vw, (min-width: 480px) 50vw, 100vw"
        ratio="aspect-[4/5]"
        priority={priority}
        className="transition-[filter] duration-300 group-hover:brightness-[0.96]"
      />
      <div className="flex flex-1 flex-col pt-4">
        <div className="flex items-center justify-between gap-3">
          {product.categoryName ? <p className="text-xs font-semibold tracking-wide text-ink-500 uppercase">{product.categoryName}</p> : <span />}
          <AvailabilityBadge availability={product.availability} />
        </div>
        <h3 className="mt-2 font-display text-xl leading-snug">
          <Link href={`/products/${product.slug}`} className="after:absolute after:inset-0 hover:text-forest-700">
            {product.name}
          </Link>
        </h3>
        {product.shortDescription ? <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-600">{product.shortDescription}</p> : null}
        <PriceLabel
          priceType={product.priceType}
          price={product.price}
          currency={product.currency}
          unit={product.unit}
          locale={locale}
          className="mt-auto pt-3 text-sm font-semibold text-ink-900"
        />
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: ProductCardData[] }) {
  return (
    <ul className="grid gap-x-6 gap-y-12 min-[480px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
      {products.map((product, index) => (
        <li key={product.id}>
          <ProductCard product={product} priority={index < 2} />
        </li>
      ))}
    </ul>
  );
}
