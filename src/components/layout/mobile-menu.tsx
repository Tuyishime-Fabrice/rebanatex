"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { NavLink } from "./nav-link";
import { LanguageSwitcher } from "./language-switcher";
import { buttonClasses } from "@/components/ui/button";
import { Wordmark } from "./logo";
import type { HeaderLink } from "./site-header";

/** Full-screen mobile navigation built on the native <dialog> (focus trap + Escape). */
export function MobileMenu({ items, quoteLabel, logoUrl, companyName }: { items: HeaderLink[]; quoteLabel: string; logoUrl: string | null; companyName: string }) {
  const t = useTranslations("a11y");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);


  return (
    <>
      <button
        type="button"
        className="inline-flex size-11 items-center justify-center rounded-full text-forest-900 hover:bg-forest-900/5 lg:hidden"
        aria-label={t("openMenu")}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <Menu className="size-6" aria-hidden="true" />
      </button>
      <dialog
        ref={dialogRef}
        onClose={() => setOpen(false)}
        // Close once a link inside the menu is followed.
        onClick={(event) => {
          if (event.target instanceof Element && event.target.closest("a")) setOpen(false);
        }}
        aria-label={t("mainNavigation")}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-fibre-50 p-0 backdrop:bg-forest-950/40 open:flex open:flex-col"
      >
        <div className="container-site flex h-16 items-center justify-between border-b border-fibre-200">
          <Wordmark logoUrl={logoUrl} name={companyName} />
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full hover:bg-forest-900/5"
            aria-label={t("closeMenu")}
            onClick={() => setOpen(false)}
            autoFocus
          >
            <X className="size-6" aria-hidden="true" />
          </button>
        </div>
        <nav aria-label={t("mainNavigation")} className="container-site flex-1 overflow-y-auto py-6">
          <ul className="divide-y divide-fibre-200">
            {items.map((item) => (
              <li key={item.href}>
                <NavLink
                  href={item.href}
                  className="flex items-center justify-between py-4 font-display text-[1.75rem] font-medium text-forest-900"
                  activeClassName="underline decoration-sprout decoration-[3px] underline-offset-8"
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="container-site flex items-center justify-between gap-4 border-t border-fibre-200 py-5">
          <LanguageSwitcher />
          <NavLink href="/business?type=custom_product#inquiry" className={buttonClasses("primary", "md")}>
            {quoteLabel}
          </NavLink>
        </div>
      </dialog>
    </>
  );
}
