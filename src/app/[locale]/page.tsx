import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { buttonClasses } from "@/components/ui/button";
import { ContentImage } from "@/components/ui/content-image";
import { ContentIcon } from "@/components/ui/icon";
import { SectionHeading } from "@/components/ui/section-heading";
import { ContentSection } from "@/components/public/content-section";
import { ProductGrid } from "@/components/public/product-card";
import { Reveal } from "@/components/public/reveal";
import { getPage } from "@/lib/content/site";
import { listProducts } from "@/lib/content/catalog";
import { getBusinessServices, getGalleryItems, getImpactMetrics, getProcessSteps, getTestimonials } from "@/lib/content/company";
import { listPosts } from "@/lib/content/news";
import { PostGrid } from "@/components/public/post-card";
import { buildMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const page = await getPage("home", locale);
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    ...buildMetadata({
      locale,
      path: "/",
      title: page?.metaTitle ?? t("defaultTitle"),
      description: page?.metaDescription ?? t("defaultDescription"),
      imagePath: page?.ogImagePath ?? page?.heroImagePath,
    }),
    title: { absolute: page?.metaTitle ?? t("defaultTitle") },
  };
}

function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2 font-semibold text-forest-800 hover:text-forest-600">
      {children}
      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
    </Link>
  );
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  const t = await getTranslations("home");
  const tSus = await getTranslations("sustainability");
  const tCommon = await getTranslations("common");
  const tFooter = await getTranslations("footer");

  const [page, featured, steps, metrics, services, gallery, testimonials, posts] = await Promise.all([
    getPage("home", locale),
    listProducts({ locale, featuredOnly: true, limit: 4 }),
    getProcessSteps(locale),
    getImpactMetrics(locale),
    getBusinessServices(locale),
    getGalleryItems(locale, { featuredOnly: true, limit: 6 }),
    getTestimonials(locale),
    listPosts(locale, 1, 3),
  ]);

  const intro = page?.sections.find((section) => section.key === "intro");
  const otherSections = page?.sections.filter((section) => section.key !== "intro") ?? [];
  const pillars = ["waste", "circular", "production", "employment", "community", "manufacturing"] as const;
  const pillarIcons = ["recycle", "leaf", "shirt", "users", "heart-handshake", "factory"];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-ink-900/10 bg-fibre-100">
        <div className="container-site grid gap-12 py-14 sm:py-20 lg:grid-cols-12 lg:items-center lg:gap-10 lg:py-24">
          <div className="lg:col-span-6">
            {page?.eyebrow ? <p className="eyebrow mb-5">{page.eyebrow}</p> : null}
            <h1 className="text-[2.6rem] leading-[1.04] sm:text-6xl lg:text-[4.25rem]">{page?.title ?? "RE-BANATEX"}</h1>
            {page?.subtitle ? <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink-600 sm:text-xl">{page.subtitle}</p> : null}
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link href="/products" className={buttonClasses("primary", "lg")}>
                {t("exploreProducts")}
              </Link>
              <Link href="/business" className={buttonClasses("outline", "lg")}>
                {t("businessInquiry")}
              </Link>
            </div>
          </div>
          <div className="relative lg:col-span-6">
            <ContentImage
              path={page?.heroImagePath}
              alt={page?.title ?? ""}
              sizes="(min-width: 1024px) 50vw, 100vw"
              ratio="aspect-[4/3] lg:aspect-[5/4]"
              priority
            />
            <div className="absolute -bottom-5 left-5 hidden bg-forest-900 px-5 py-4 text-fibre-50 sm:block">
              <p className="font-display text-lg leading-tight">{tFooter("madeIn")}</p>
            </div>
          </div>
        </div>
      </section>

      {intro ? <ContentSection section={intro} /> : null}

      {/* Featured products */}
      {featured.items.length ? (
        <section className="py-16 lg:py-24" aria-labelledby="featured-heading">
          <div className="container-site">
            <div className="mb-12 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <SectionHeading id="featured-heading" title={t("featuredTitle")} lead={t("featuredLead")} />
              <MoreLink href="/products">{tCommon("viewAll")}</MoreLink>
            </div>
            <ProductGrid products={featured.items} />
          </div>
        </section>
      ) : null}

      {/* Process overview */}
      {steps.length ? (
        <section className="fibre-texture-dark py-16 text-fibre-50 lg:py-24" aria-labelledby="process-heading">
          <div className="container-site">
            <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <SectionHeading id="process-heading" title={t("processTitle")} lead={t("processLead")} tone="inverse" />
              <Link href="/process" className={buttonClasses("light", "md", "self-start lg:self-auto")}>
                {t("processCta")}
              </Link>
            </div>
            <ol className="grid gap-px overflow-hidden bg-fibre-100/15 sm:grid-cols-2 lg:grid-cols-3">
              {steps.slice(0, 6).map((step) => (
                <li key={step.id} className="bg-forest-900 p-7">
                  <div className="flex items-center justify-between">
                    <ContentIcon name={step.icon} className="size-7 text-fibre-400" />
                    <span className="font-display text-3xl text-fibre-100/30">{String(step.stepNumber).padStart(2, "0")}</span>
                  </div>
                  <h3 className="mt-6 text-xl text-fibre-50">{step.title}</h3>
                  {step.summary ? <p className="mt-2 leading-relaxed text-fibre-200">{step.summary}</p> : null}
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {/* Sustainability & impact */}
      <section className="py-16 lg:py-24" aria-labelledby="impact-heading">
        <div className="container-site grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading id="impact-heading" title={t("impactTitle")} lead={t("impactLead")} />
            <div className="mt-8">
              <MoreLink href="/sustainability">{t("impactCta")}</MoreLink>
            </div>
          </div>
          <div className="lg:col-span-8">
            {metrics.length ? (
              <dl className="grid gap-px bg-ink-200 sm:grid-cols-2">
                {metrics.slice(0, 4).map((metric) => (
                  <div key={metric.id} className="bg-fibre-50 p-7">
                    <dt className="text-sm font-semibold text-ink-600">{metric.label}</dt>
                    <dd className="mt-2 font-display text-5xl text-forest-800">
                      {new Intl.NumberFormat(locale === "rw" ? "en" : locale).format(metric.value)}
                      {metric.unit ? <span className="ml-1 text-2xl text-ink-600">{metric.unit}</span> : null}
                    </dd>
                    {metric.asOfDate ? <dd className="mt-2 text-xs text-ink-500">{tCommon("asOf", { date: formatDate(metric.asOfDate, locale) })}</dd> : null}
                  </div>
                ))}
              </dl>
            ) : (
              <ul className="grid gap-px bg-ink-200 sm:grid-cols-2 lg:grid-cols-3">
                {pillars.map((pillar, index) => (
                  <li key={pillar} className="flex flex-col gap-4 bg-fibre-50 p-6">
                    <ContentIcon name={pillarIcons[index]} className="size-6 text-leaf-600" />
                    <p className="font-display text-lg leading-snug text-ink-950">{tSus(`pillars.${pillar}`)}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* Business solutions */}
      {services.length ? (
        <section className="bg-fibre-100 py-16 lg:py-24" aria-labelledby="business-heading">
          <div className="container-site">
            <div className="mb-12 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <SectionHeading id="business-heading" title={t("businessTitle")} lead={t("businessLead")} />
              <MoreLink href="/business">{tCommon("learnMore")}</MoreLink>
            </div>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service, index) => (
                <li key={service.id}>
                  <Reveal delay={index * 0.04} className="h-full">
                    <Link
                      href={`/business?type=${service.inquiryType}#inquiry`}
                      className="group flex h-full flex-col border border-ink-900/10 bg-fibre-50 p-7 transition-colors hover:border-forest-700"
                    >
                      <ContentIcon name={service.icon} className="size-7 text-forest-700" />
                      <h3 className="mt-6 text-xl">{service.title}</h3>
                      {service.summary ? <p className="mt-2 flex-1 leading-relaxed text-ink-600">{service.summary}</p> : null}
                      <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-forest-800">
                        {t("businessInquiry")}
                        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </Link>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Gallery */}
      {gallery.length ? (
        <section className="py-16 lg:py-24" aria-labelledby="gallery-heading">
          <div className="container-site">
            <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <SectionHeading id="gallery-heading" title={t("galleryTitle")} />
              <MoreLink href="/gallery">{t("galleryCta")}</MoreLink>
            </div>
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
              {gallery.map((item, index) => (
                <li key={item.id} className={index === 0 ? "col-span-2 row-span-2 md:col-span-1" : undefined}>
                  <ContentImage path={item.imagePath} alt={item.altText} sizes="(min-width: 768px) 33vw, 50vw" ratio="aspect-square" className="h-full" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Testimonials */}
      {testimonials.length ? (
        <section className="bg-fibre-100 py-16 lg:py-24" aria-labelledby="testimonials-heading">
          <div className="container-site">
            <SectionHeading id="testimonials-heading" title={t("testimonialsTitle")} className="mb-12" />
            <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.slice(0, 3).map((item) => (
                <li key={item.id}>
                  <figure className="flex h-full flex-col border-l-2 border-fibre-400 bg-fibre-50 p-7">
                    <blockquote className="flex-1 font-display text-lg leading-relaxed text-ink-900">“{item.quote}”</blockquote>
                    <figcaption className="mt-6 text-sm">
                      <span className="font-semibold text-ink-900">{item.authorName}</span>
                      {item.authorTitle || item.organization ? (
                        <span className="block text-ink-600">{[item.authorTitle, item.organization].filter(Boolean).join(", ")}</span>
                      ) : null}
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* News */}
      {posts.items.length ? (
        <section className="py-16 lg:py-24" aria-labelledby="news-heading">
          <div className="container-site">
            <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <SectionHeading id="news-heading" title={t("newsTitle")} />
              <MoreLink href="/news">{tCommon("viewAll")}</MoreLink>
            </div>
            <PostGrid posts={posts.items} locale={locale} />
          </div>
        </section>
      ) : null}

      {otherSections.map((section, index) => (
        <ContentSection key={section.id} section={section} index={index} />
      ))}
    </>
  );
}
