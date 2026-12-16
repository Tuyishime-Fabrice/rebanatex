import type { ReactNode } from "react";
import { Wordmark } from "@/components/layout/logo";

export function AuthCard({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) {
  return (
    <main id="admin-main" className="flex min-h-dvh items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center"><Wordmark /></div>
        <div className="border border-ink-900/10 bg-fibre-50 p-8 shadow-sm">
          <h1 className="text-2xl">{title}</h1>
          {lead ? <p className="mt-2 text-sm text-ink-600">{lead}</p> : null}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </main>
  );
}
