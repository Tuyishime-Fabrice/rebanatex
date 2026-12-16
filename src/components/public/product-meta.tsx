import { useTranslations } from "next-intl";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import type { Availability, PriceType } from "@/lib/content/catalog";
import { formatPrice } from "@/lib/utils";

const AVAILABILITY_TONE: Record<Availability, BadgeTone> = {
  in_stock: "green",
  made_to_order: "fibre",
  limited: "warning",
  out_of_stock: "neutral",
};

export function AvailabilityBadge({ availability }: { availability: Availability }) {
  const t = useTranslations("products.availability");
  return <Badge tone={AVAILABILITY_TONE[availability]}>{t(availability)}</Badge>;
}

export function PriceLabel({
  priceType,
  price,
  currency,
  unit,
  locale,
  className,
}: {
  priceType: PriceType;
  price: number | null;
  currency: string;
  unit: string | null;
  locale: string;
  className?: string;
}) {
  const t = useTranslations("products.price");
  if (priceType === "on_request" || price === null) return <span className={className}>{t("on_request")}</span>;
  const formatted = formatPrice(price, currency, locale);
  return (
    <span className={className}>
      {priceType === "from" ? t("from", { price: formatted }) : t("fixed", { price: formatted })}
      {unit ? <span className="font-normal text-ink-500"> {t("per", { unit })}</span> : null}
    </span>
  );
}
