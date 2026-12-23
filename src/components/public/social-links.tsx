import { getTranslations } from "next-intl/server";
import { SocialIcon } from "@/components/ui/social-icon";
import type { SiteSettings } from "@/lib/content/site";
import { cn } from "@/lib/utils";

/** RE-BANATEX's social profiles as icon links, each with a spoken label. Hidden when there are none. */
export async function SocialLinks({ links, tone = "light", className }: { links: SiteSettings["social"]; tone?: "light" | "dark"; className?: string }) {
  if (!links.length) return null;
  const t = await getTranslations("footer");
  const tA11y = await getTranslations("a11y");
  return (
    <ul className={cn("flex flex-wrap gap-2", className)} aria-label={t("follow")}>
      {links.map((link) => (
        <li key={link.label}>
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t("socialProfile", { network: link.label })} ${tA11y("external")}`}
            className={cn(
              "grid size-11 place-items-center rounded-full border transition-colors",
              tone === "dark"
                ? "border-cream/30 text-cream hover:border-sprout hover:text-sprout"
                : "border-fibre-300 text-forest-900 hover:border-forest-900 hover:bg-forest-900/5",
            )}
          >
            <SocialIcon network={link.label} className="size-4.5" />
          </a>
        </li>
      ))}
    </ul>
  );
}
