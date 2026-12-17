"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase, Calendar, FileText, History, Image as ImageIcon, Inbox, Layers, LayoutDashboard, LogOut, Mail, Menu,
  Package, Settings, Shield, Tags, UserCircle, Users, X, type LucideIcon, MailPlus } from "lucide-react";
import { Wordmark } from "@/components/layout/logo";
import type { AdminNavGroup } from "@/lib/admin/nav";
import { signOut } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  "layout-dashboard": LayoutDashboard, inbox: Inbox, mail: Mail, calendar: Calendar, package: Package, tags: Tags,
  "file-text": FileText, layers: Layers, image: ImageIcon, briefcase: Briefcase, users: Users, settings: Settings,
  shield: Shield, history: History, "mail-plus": MailPlus,
};

export function AdminSidebar({ groups, user }: { groups: AdminNavGroup[]; user: { name: string; roleLabel: string } }) {
  const pathname = usePathname();
  // The drawer remembers the page it was opened on, so it closes by itself after navigating.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (value: boolean) => setOpenOn(value ? pathname : null);

  const matches = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`));
  // The most specific matching link wins, so /admin/content/products highlights
  // "Products" rather than "Content library".
  const activeHref = groups
    .flatMap((group) => group.items.map((item) => item.href))
    .filter(matches)
    .sort((a, b) => b.length - a.length)[0];
  const isActive = (href: string) => href === activeHref;

  const nav = (
    <nav aria-label="Dashboard" className="flex-1 overflow-y-auto px-3 py-4">
      {groups.map((group) => (
        <div key={group.label || "root"} className="mb-5">
          {group.label ? <p className="mb-1.5 px-3 text-[0.7rem] font-semibold tracking-wider text-fibre-300/70 uppercase">{group.label}</p> : null}
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = ICONS[item.icon] ?? LayoutDashboard;
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-sm px-3 py-2 text-sm transition-colors",
                      active ? "bg-fibre-50/12 font-semibold text-fibre-50" : "text-fibre-200 hover:bg-fibre-50/8 hover:text-fibre-50",
                    )}
                  >
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const footer = (
    <div className="border-t border-fibre-50/10 p-3">
      <Link href="/admin/profile" className="flex items-center gap-3 rounded-sm px-3 py-2 text-sm text-fibre-100 hover:bg-fibre-50/8">
        <UserCircle className="size-5 shrink-0" aria-hidden="true" />
        <span className="min-w-0">
          <span className="block truncate font-semibold">{user.name}</span>
          <span className="block truncate text-xs text-fibre-300">{user.roleLabel}</span>
        </span>
      </Link>
      <form action={signOut}>
        <button type="submit" className="mt-1 flex w-full items-center gap-3 rounded-sm px-3 py-2 text-sm text-fibre-200 hover:bg-fibre-50/8 hover:text-fibre-50">
          <LogOut className="size-4" aria-hidden="true" />
          Sign out
        </button>
      </form>
    </div>
  );

  return (
    <>
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between bg-forest-900 px-4 text-fibre-50 lg:hidden">
        <Wordmark tone="light" />
        <button type="button" onClick={() => setOpen(true)} className="flex size-10 items-center justify-center rounded-sm hover:bg-fibre-50/10" aria-expanded={open} aria-controls="admin-sidebar">
          <Menu className="size-5" aria-hidden="true" />
          <span className="sr-only">Open menu</span>
        </button>
      </div>
      {open ? <div className="fixed inset-0 z-40 bg-ink-950/50 lg:hidden" onClick={() => setOpen(false)} aria-hidden="true" /> : null}
      <aside
        id="admin-sidebar"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-forest-900 transition-transform lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between px-6">
          <Link href="/admin" aria-label="RE-BANATEX dashboard home">
            <Wordmark tone="light" />
          </Link>
          <button type="button" onClick={() => setOpen(false)} className="flex size-9 items-center justify-center rounded-sm text-fibre-100 hover:bg-fibre-50/10 lg:hidden">
            <X className="size-5" aria-hidden="true" />
            <span className="sr-only">Close menu</span>
          </button>
        </div>
        {nav}
        {footer}
      </aside>
    </>
  );
}
