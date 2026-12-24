import { SectionHeading } from "@/components/ui/section-heading";
import type { Partner } from "@/lib/content/company";
import { publicStorageUrl } from "@/lib/storage";

export function PartnerList({ title, partners }: { title: string; partners: Partner[] }) {
  return (
    <section id="partners" className="scroll-mt-24 py-16 lg:py-24" aria-labelledby="partners-heading">
      <div className="container-site">
        <SectionHeading id="partners-heading" title={title} className="mb-12" />
        {/* Lines are cell borders, so an unfilled last row stays blank instead of showing a grey block. */}
        <ul className="grid grid-cols-2 border-t border-l border-ink-200 sm:grid-cols-3 lg:grid-cols-5">
          {partners.map((partner) => {
            const logo = publicStorageUrl(partner.logoPath);
            const body = (
              <>
                {logo ? (
                  // eslint-disable-next-line @next/next/no-img-element -- logos vary in format/aspect; small and lazy-loaded.
                  <img src={logo} alt={partner.name} loading="lazy" className="h-14 w-auto max-w-full object-contain" />
                ) : (
                  <span className="font-display text-lg text-ink-900">{partner.name}</span>
                )}
                {partner.year ? <span className="mt-2 text-xs text-ink-500">{partner.year}</span> : null}
              </>
            );
            return (
              <li key={partner.id} className="flex border-r border-b border-ink-200 bg-fibre-50">
                {partner.websiteUrl ? (
                  <a href={partner.websiteUrl} target="_blank" rel="noopener noreferrer" className="flex w-full flex-col items-center justify-center p-6 text-center hover:bg-white">
                    {body}
                  </a>
                ) : (
                  <div className="flex w-full flex-col items-center justify-center p-6 text-center">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
