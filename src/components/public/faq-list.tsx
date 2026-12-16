import { ChevronDown } from "lucide-react";
import { RichText } from "@/components/ui/rich-text";
import type { Faq } from "@/lib/content/company";

/** Native disclosure widgets: keyboard and screen-reader accessible without JavaScript. */
export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="divide-y divide-ink-900/10 border-y border-ink-900/10">
      {faqs.map((faq) => (
        <details key={faq.id} className="group py-1">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-semibold [&::-webkit-details-marker]:hidden">
            {faq.question}
            <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <RichText content={faq.answer} className="pb-6 text-ink-700" />
        </details>
      ))}
    </div>
  );
}
