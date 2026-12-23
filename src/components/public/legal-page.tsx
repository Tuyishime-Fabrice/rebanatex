import { notFound } from "next/navigation";
import { PageHero } from "@/components/public/page-hero";
import { RichText } from "@/components/ui/rich-text";
import { getPage } from "@/lib/content/site";

/**
 * Terms, Returns and Delivery: shown only once RE-BANATEX publishes the page
 * (published: true in src/content/pages.ts). Drafts return 404.
 */
export async function LegalPage({ pageKey, locale, fallbackTitle }: { pageKey: "terms" | "returns" | "delivery"; locale: string; fallbackTitle: string }) {
  const page = await getPage(pageKey, locale);
  if (!page?.body) notFound();
  return (
    <>
      <PageHero eyebrow={page.eyebrow} title={page.title || fallbackTitle} subtitle={page.subtitle} breadcrumbs={[{ label: page.title || fallbackTitle }]} compact />
      <div className="container-site max-w-3xl py-14 lg:py-20">
        <RichText content={page.body} />
      </div>
    </>
  );
}
