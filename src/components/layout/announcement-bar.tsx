import { Link } from "@/i18n/navigation";
import type { SiteSettings } from "@/lib/content/site";

/** Thin forest bar above the header; text and link are managed in Site settings. */
export function AnnouncementBar({ announcement }: { announcement: SiteSettings["announcement"] }) {
  if (!announcement) return null;
  const { text, label, href } = announcement;
  return (
    <div className="bg-forest-900 px-4 py-2.5 text-center text-[0.8125rem] leading-[1.6] text-cream">
      <p>
        {text}{" "}
        {href && label ? (
          /^https?:/.test(href) ? (
            <a href={href} className="underline underline-offset-2 hover:text-sprout" target="_blank" rel="noopener noreferrer">
              {label}
            </a>
          ) : (
            <Link href={href} className="underline underline-offset-2 hover:text-sprout">
              {label}
            </Link>
          )
        ) : null}
      </p>
    </div>
  );
}
