import { Suspense } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { AdminSidebar } from "@/components/admin/sidebar";
import { ADMIN_NAV } from "@/lib/admin/nav";
import { can, ROLE_LABELS } from "@/lib/auth/permissions";
import { requireStaff } from "@/lib/auth/session";

async function Shell({ children }: { children: React.ReactNode }) {
  const session = await requireStaff();
  const groups = ADMIN_NAV.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.capability || can(session.roles, item.capability)),
  })).filter((group) => group.items.length);
  const topRole = (["super_admin", "admin", "editor", "hr"] as const).find((role) => session.roles.includes(role));
  return (
    <div className="lg:flex">
      <AdminSidebar groups={groups} user={{ name: session.fullName ?? session.email, roleLabel: topRole ? ROLE_LABELS[topRole] : "" }} />
      <div className="min-w-0 flex-1">
        <div className="hidden h-16 items-center justify-end border-b border-ink-900/10 bg-fibre-50 px-8 lg:flex">
          <Link href="/" target="_blank" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-700 hover:text-ink-900">
            View website
            <ExternalLink className="size-3.5" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </Link>
        </div>
        <main id="admin-main" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}

function ShellFallback() {
  return (
    <div className="lg:flex" aria-busy="true">
      <div className="hidden h-dvh w-64 bg-forest-900 lg:block" />
      <div className="flex-1 p-8">
        <div className="h-8 w-64 animate-pulse bg-fibre-200" />
        <div className="mt-8 h-64 animate-pulse bg-fibre-200" />
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}
