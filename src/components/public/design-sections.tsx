import type { ReactNode } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { ContentImage } from "@/components/ui/content-image";
import { ContentIcon } from "@/components/ui/icon";
import { RichText } from "@/components/ui/rich-text";
import { ArrowButtonLink, Eyebrow, TextLink } from "@/components/ui/action-link";
import type { PageSection } from "@/lib/content/site";
import type { Partner, ProcessStep, Testimonial } from "@/lib/content/company";
import type { ProductCard } from "@/lib/content/catalog";
import { publicStorageUrl } from "@/lib/storage";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/* Home hero: full-bleed photograph with the design's diagonal dark gradient. */
/* -------------------------------------------------------------------------- */
export function ImageHero({
  title,
  subtitle,
  imagePath,
  imageAlt,
  primary,
  secondary,
}: {
  title: string;
  subtitle?: string | null;
  imagePath?: string | null;
  imageAlt?: string;
  primary?: { href: string; label: string };
  secondary?: { href: string; label: string };
}) {
  const src = publicStorageUrl(imagePath);
  return (
    <section className="relative isolate flex min-h-[560px] items-end overflow-hidden bg-forest-900 lg:h-[650px]">
      {src ? (
        <Image src={src} alt={imageAlt ?? ""} fill priority sizes="100vw" quality={80} className="-z-20 object-cover" />
      ) : (
        <div className="fibre-texture-dark absolute inset-0 -z-20" aria-hidden="true" />
      )}
      <div
        className="absolute inset-0 -z-10"
        aria-hidden="true"
        style={{ backgroundImage: "linear-gradient(144deg, rgb(10 10 10 / 0.6) 0%, rgb(10 10 10 / 0.3) 40%, rgb(10 10 10 / 0.5) 100%)" }}
      />
      <div className="container-site w-full pt-32 pb-14 lg:pb-20">
        <div className="flex flex-col gap-6 text-white lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <h1 className="title-case max-w-[663px] text-[2.5rem] leading-[1.02] text-white sm:text-5xl lg:text-[56px] lg:leading-none">{title}</h1>
          {subtitle ? <p className="max-w-[572px] text-base leading-normal text-white/95">{subtitle}</p> : null}
        </div>
        {primary || secondary ? (
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
            {primary ? <ArrowButtonLink href={primary.href}>{primary.label}</ArrowButtonLink> : null}
            {secondary ? (
              <TextLink href={secondary.href} tone="light">
                {secondary.label}
              </TextLink>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Partner / recognition logo strip (scrolling, pauses for reduced motion).  */
/* -------------------------------------------------------------------------- */
export function PartnerStrip({ partners, label }: { partners: Partner[]; label: string }) {
  const withLogos = partners.filter((partner) => partner.logoPath);
  if (!withLogos.length) return null;
  const loop = [...withLogos, ...withLogos];
  return (
    <section aria-label={label} className="relative overflow-hidden bg-[#f6f6f6]">
      <ul className="flex w-max animate-[marquee_40s_linear_infinite] motion-reduce:animate-none hover:[animation-play-state:paused]">
        {loop.map((partner, index) => {
          const content = (
            <span className="relative block size-[90px]">
              <Image src={publicStorageUrl(partner.logoPath)!} alt={index < withLogos.length ? partner.name : ""} fill sizes="90px" className="object-contain" />
            </span>
          );
          return (
            <li key={`${partner.id}-${index}`} aria-hidden={index >= withLogos.length || undefined} className="grid h-[140px] w-[120px] shrink-0 place-items-center">
              {partner.websiteUrl && index < withLogos.length ? (
                <a href={partner.websiteUrl} target="_blank" rel="noopener noreferrer" title={partner.name}>
                  {content}
                </a>
              ) : (
                content
              )}
            </li>
          );
        })}
      </ul>
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{ backgroundImage: "linear-gradient(90deg, #fff 5%, rgb(239 239 239 / 0.3) 20%, rgb(204 204 204 / 0) 50%, rgb(255 255 255 / 0.3) 80%, #f4f4f4 95%)" }}
      />
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Text + rounded image split ("About us", "The environmental impact").       */
/* -------------------------------------------------------------------------- */
export function FeatureSplit({
  section,
  imageSide = "right",
  headingLevel = "h2",
  className,
  children,
}: {
  section: PageSection;
  imageSide?: "left" | "right";
  headingLevel?: "h2" | "h3";
  className?: string;
  children?: ReactNode;
}) {
  const Heading = headingLevel;
  return (
    <section className={cn("py-16 lg:py-20", className)}>
      <div className="container-site grid items-center gap-10 lg:grid-cols-2 lg:gap-[60px]">
        <div className={cn("flex flex-col gap-10", imageSide === "left" && "lg:order-2")}>
          <div className="flex flex-col gap-1.5">
            {section.eyebrow ? <Eyebrow>{section.eyebrow}</Eyebrow> : null}
            {section.heading ? (
              <Heading className={cn("title-case", headingLevel === "h2" ? "heading-2" : "heading-3")}>{section.heading}</Heading>
            ) : null}
          </div>
          <RichText content={section.body} />
          {children}
        </div>
        <div className={cn(imageSide === "left" && "lg:order-1")}>
          <ContentImage
            path={section.imagePath}
            alt={section.imageAlt ?? section.heading ?? ""}
            sizes="(min-width: 1024px) 45vw, 100vw"
            ratio={imageSide === "left" ? "aspect-[617/504]" : "aspect-[582/465]"}
            className={imageSide === "left" ? "rounded-md" : "rounded-lg"}
          />
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Collection card: image with name on a gradient, category pill and arrow.   */
/* -------------------------------------------------------------------------- */
export function ShowcaseCard({ product, priority }: { product: ProductCard; priority?: boolean }) {
  return (
    <Link href={`/products/${product.slug}`} className="group relative block overflow-hidden rounded-md bg-fibre-100">
      <ContentImage
        path={product.imagePath}
        alt={product.imageAlt ?? product.name}
        sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
        ratio="aspect-[305/352]"
        priority={priority}
        className="transition-transform duration-500 group-hover:scale-[1.03]"
      />
      <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent_57%,rgb(0_0_0/0.4)_90%)]" aria-hidden="true" />
      {product.categoryName ? (
        <span className="absolute top-3.5 left-3.5 rounded-full bg-fibre-50 px-3 py-1.5 text-xs font-medium text-forest-900">{product.categoryName}</span>
      ) : null}
      <span className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 px-4 pb-5">
        <span className="font-display text-xl leading-[1.25] font-medium text-mist-light">{product.name}</span>
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-sprout text-forest-900 transition-transform group-hover:rotate-45" aria-hidden="true">
          <ArrowUpRight className="size-[18px]" />
        </span>
      </span>
    </Link>
  );
}

/* -------------------------------------------------------------------------- */
/* "From farm to fabric": numbered phases on forest.                           */
/* -------------------------------------------------------------------------- */
export function ProcessPhases({
  steps,
  eyebrow,
  title,
  lead,
  action,
  variant = "cards",
}: {
  steps: ProcessStep[];
  eyebrow?: string;
  title: string;
  lead?: string;
  action?: ReactNode;
  /** "cards": large image cards (home); "timeline": ruled list with labels (product page). */
  variant?: "cards" | "timeline";
}) {
  if (!steps.length) return null;
  return (
    <section className="bg-forest-900 py-20 text-mist lg:py-32">
      <div className="container-site">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex max-w-[720px] flex-col gap-4">
            {eyebrow ? <Eyebrow tone="inverse">{eyebrow}</Eyebrow> : null}
            <h2 className="heading-2 title-case text-cream">{title}</h2>
          </div>
          {lead ? <p className="max-w-[400px] text-base leading-[1.6]">{lead}</p> : null}
          {action}
        </div>
        {variant === "cards" ? (
          <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {steps.map((step) => (
              <li key={step.id} className="flex flex-col gap-[18px]">
                <div className="relative overflow-hidden rounded-md bg-forest-700">
                  <ContentImage path={step.imagePath} alt={step.imageAlt ?? step.title} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" ratio="aspect-[305/352]" tone="dark" />
                  <span className="absolute top-3.5 left-3.5 rounded-full bg-sprout px-3 py-1.5 font-display text-sm leading-[1.6] font-medium text-forest-900">
                    {String(step.stepNumber).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="font-display text-2xl leading-[1.2] font-medium text-cream">{step.title}</h3>
                {step.summary ? <p className="text-[0.9375rem] leading-[1.6]">{step.summary}</p> : null}
              </li>
            ))}
          </ol>
        ) : (
          <ol className="mt-12 grid border-t border-cream sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <li key={step.id} className="flex flex-col gap-3.5 pt-6 pr-6 pb-6">
                <p className="font-display text-sm leading-[1.6] text-sprout">
                  {String(step.stepNumber).padStart(2, "0")} — {step.title}
                </p>
                <ContentImage path={step.imagePath} alt={step.imageAlt ?? step.title} sizes="(min-width: 1024px) 20vw, 50vw" ratio="aspect-[276/184]" className="rounded-sm" tone="dark" />
                {step.summary ? <p className="text-[0.9375rem] leading-[1.6]">{step.summary}</p> : null}
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Founder / partner quote over a dimmed photograph.                           */
/* -------------------------------------------------------------------------- */
export function QuoteBanner({ testimonial }: { testimonial: Testimonial | undefined }) {
  if (!testimonial) return null;
  const src = publicStorageUrl(testimonial.photoPath);
  return (
    <section className="relative isolate overflow-hidden bg-forest-900">
      {src ? <Image src={src} alt="" fill sizes="100vw" className="-z-20 object-cover opacity-45" /> : null}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(6_46_45/0.4),rgb(6_46_45/0.8))]" aria-hidden="true" />
      <figure className="mx-auto flex min-h-[600px] max-w-[960px] flex-col items-center justify-center gap-8 px-6 py-24 text-center">
        <blockquote className="font-display text-[1.75rem] leading-[1.2] tracking-[-0.015em] text-fibre-50 sm:text-[2.2rem] lg:text-[2.56rem]">
          “{testimonial.quote}”
        </blockquote>
        <figcaption className="flex flex-col items-center">
          <span className="font-medium text-cream">{testimonial.authorName}</span>
          {testimonial.authorTitle ? <span className="text-[0.8125rem] text-mist">{testimonial.authorTitle}</span> : null}
        </figcaption>
      </figure>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* "Custom banana fiber solutions" rounded forest banner with image.          */
/* -------------------------------------------------------------------------- */
export function CustomOrderBanner({ section, fallbackHref = "/business?type=custom_product#inquiry" }: { section: PageSection | undefined; fallbackHref?: string }) {
  if (!section) return null;
  return (
    <section className="bg-white py-16 lg:py-20">
      <div className="container-site">
        <div className="grid overflow-hidden rounded-xl bg-forest-800 lg:grid-cols-[492fr_580fr]">
          <div className="flex flex-col justify-center gap-6 p-8 sm:p-12 lg:p-16">
            {section.heading ? <h2 className="heading-2 title-case text-cream">{section.heading}</h2> : null}
            {section.body ? <p className="max-w-[480px] text-base leading-[1.6] text-mist">{section.body}</p> : null}
            <div>
              <ArrowButtonLink href={section.ctaHref ?? fallbackHref} tone="on-dark">
                {section.ctaLabel ?? "Start a custom order"}
              </ArrowButtonLink>
            </div>
          </div>
          <ContentImage path={section.imagePath} alt={section.imageAlt ?? ""} sizes="(min-width: 1024px) 50vw, 100vw" ratio="aspect-[580/420] lg:aspect-auto lg:h-full lg:min-h-[420px]" tone="dark" />
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Four-up value strip (Shop, Materials, Contact).                             */
/* -------------------------------------------------------------------------- */
export function ValueStrip({ items }: { items: { icon: string; title: string; text: string | null }[] }) {
  const visible = items.filter((item) => item.text);
  if (!visible.length) return null;
  return (
    <section className="border-y border-fibre-200 bg-fibre-50">
      <div className="container-site">
        <ul className={cn("mx-auto grid max-w-[1360px] sm:grid-cols-2 lg:px-10", visible.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3")}>
          {visible.map((item) => (
            <li key={item.title} className="flex gap-4 py-6 pr-6 lg:py-8">
              <ContentIcon name={item.icon} className="size-7 shrink-0 text-forest-900" />
              <div>
                <p className="text-[0.9375rem] leading-[1.6] font-semibold text-ink-950">{item.title}</p>
                <p className="text-sm leading-[1.6] text-ink-500">{item.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Shop "Custom orders": two offset photographs beside eyebrow, H2, copy,     */
/* the starting price of the custom-order product and a call to action.       */
/* -------------------------------------------------------------------------- */
export function CustomOrderFeature({
  section,
  product,
  priceText,
}: {
  section: PageSection | undefined;
  product: ProductCard | undefined;
  priceText: string | null;
}) {
  if (!section?.heading) return null;
  const href = section.ctaHref ?? "/business?type=custom_product#inquiry";
  return (
    <section className="py-16 lg:py-[115px]" aria-labelledby="custom-order-heading">
      <div className="container-site">
        <div className="grid items-center gap-10 lg:max-w-[1200px] lg:grid-cols-[578fr_558fr] lg:gap-16">
          <div className="grid grid-cols-2 gap-4">
            <ContentImage path={product?.imagePath ?? null} alt={product?.imageAlt ?? ""} sizes="(min-width: 1024px) 281px, 50vw" ratio="aspect-[281/351]" className="rounded-md" />
            <div className="pt-12">
              <ContentImage path={section.imagePath} alt={section.imageAlt ?? ""} sizes="(min-width: 1024px) 281px, 50vw" ratio="aspect-[281/351]" className="rounded-md" />
            </div>
          </div>
          <div className="flex flex-col items-start gap-6">
            {section.eyebrow ? <Eyebrow>{section.eyebrow}</Eyebrow> : null}
            <h2 id="custom-order-heading" className="heading-2 title-case">
              {section.heading}
            </h2>
            {section.body ? <p className="text-base leading-[1.6] text-ink-600">{section.body}</p> : null}
            {priceText ? <p className="title-case font-display text-[1.375rem] leading-tight font-medium text-forest-900">{priceText}</p> : null}
            <ArrowButtonLink href={href}>{section.ctaLabel ?? section.heading}</ArrowButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Section header used across pages: eyebrow, H2 and an optional action.      */
/* -------------------------------------------------------------------------- */
export function SectionHeader({ eyebrow, title, action, id, className }: { eyebrow?: string | null; title: string; action?: ReactNode; id?: string; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="flex max-w-[760px] flex-col gap-2.5">
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <h2 id={id} className="heading-2 title-case">
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Split page header (About, Materials, Contact): large title, intro right,   */
/* optional wide rounded photograph.                                           */
/* -------------------------------------------------------------------------- */
export function SplitHero({
  title,
  subtitle,
  imagePath,
  imageAlt,
  breadcrumbs,
  bordered,
  variant = "display",
  className,
}: {
  title: string;
  subtitle?: string | null;
  imagePath?: string | null;
  imageAlt?: string;
  breadcrumbs: ReactNode;
  bordered?: boolean;
  /** display: Shop, Materials, Contact (89.6px). statement: About (81.92px, longer line). */
  variant?: "display" | "statement";
  className?: string;
}) {
  const statement = variant === "statement";
  return (
    <section className={cn("bg-fibre-50", bordered && "border-b border-fibre-200")}>
      <div className={cn("container-site pt-10 lg:pt-16", statement && "lg:pt-[76.8px]", className ?? (bordered ? "pb-12 lg:pb-16" : "pb-10"))}>
        {breadcrumbs}
        <div className={cn("flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between", statement ? "pt-6 lg:gap-8" : "pt-6 lg:gap-16 lg:pt-7")}>
          <h1
            className={cn(
              "font-display font-medium text-forest-900",
              statement
                ? "max-w-[808px] text-[2.75rem] leading-[0.96] tracking-[-0.03em] sm:text-6xl lg:text-[5.12rem]"
                : "text-[3rem] leading-[0.92] tracking-[-0.035em] sm:text-7xl lg:text-[5.6rem]",
            )}
          >
            {title}
          </h1>
          {subtitle ? <p className={cn("shrink-0 text-base leading-[1.6] text-ink-600", statement ? "lg:w-[360px]" : "lg:w-[420px]")}>{subtitle}</p> : null}
        </div>
        {imagePath !== undefined ? (
          <ContentImage
            path={imagePath}
            alt={imageAlt ?? title}
            sizes="(min-width: 1440px) 1280px, 100vw"
            ratio="aspect-[4/3] sm:aspect-[1280/514]"
            className={cn("rounded-xl", statement ? "mt-10" : "mt-9")}
            priority
          />
        ) : null}
      </div>
    </section>
  );
}
