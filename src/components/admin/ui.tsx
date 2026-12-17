import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { humanize } from "@/lib/admin/format";
import { cn } from "@/lib/utils";

export function PageHeader({ title, description, actions, back }: { title: string; description?: ReactNode; actions?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <header className="mb-8">
      {back ? (
        <Link href={back.href} className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-ink-600 hover:text-ink-900">
          <ChevronLeft className="size-4" aria-hidden="true" />
          {back.label}
        </Link>
      ) : null}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl leading-tight">{title}</h1>
          {description ? <p className="mt-2 max-w-3xl text-ink-600">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </div>
    </header>
  );
}

export function Panel({ title, actions, children, className }: { title?: string; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("border border-ink-900/10 bg-fibre-50", className)}>
      {title ? (
        <div className="flex items-center justify-between gap-4 border-b border-ink-900/10 px-5 py-3.5">
          <h2 className="font-sans text-base font-semibold">{title}</h2>
          {actions}
        </div>
      ) : null}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function Table({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-x-auto border border-ink-900/10 bg-fibre-50", className)}>
      <table className="w-full min-w-[40rem] text-left text-sm [&_td]:px-4 [&_td]:py-3 [&_th]:px-4 [&_th]:py-3 [&_thead]:bg-fibre-100 [&_thead_th]:text-xs [&_thead_th]:font-semibold [&_thead_th]:tracking-wide [&_thead_th]:text-ink-600 [&_thead_th]:uppercase [&_tbody_tr]:border-t [&_tbody_tr]:border-ink-900/8 [&_tbody_tr:hover]:bg-fibre-100/60">
        {children}
      </table>
    </div>
  );
}

export function EmptyRow({ colSpan, children }: { colSpan: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="py-10! text-center text-ink-500">
        {children}
      </td>
    </tr>
  );
}

const STATUS_TONES: Record<string, BadgeTone> = {
  subscribed: "green",
  unsubscribed: "neutral",
  new: "info", received: "info", pending: "warning", draft: "neutral", read: "neutral",
  contacted: "fibre", in_progress: "fibre", under_review: "fibre", rescheduled: "fibre",
  quoted: "green", approved: "green", published: "green", open: "green", replied: "green", shortlisted: "green", interview: "green", offer: "green",
  completed: "neutral", hired: "green", closed: "neutral", archived: "neutral", cancelled: "neutral", withdrawn: "neutral",
  declined: "danger", rejected: "danger",
};

export function StatusBadge({ status }: { status: string }) {
  return <Badge tone={STATUS_TONES[status] ?? "neutral"}>{humanize(status)}</Badge>;
}

export function DefinitionList({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.label}>
          <dt className="text-xs font-semibold tracking-wide text-ink-500 uppercase">{item.label}</dt>
          <dd className="mt-1 break-words">{item.value ?? "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

export function AdminPagination({ page, total, perPage, basePath, query }: { page: number; total: number; perPage: number; basePath: string; query: Record<string, string | undefined> }) {
  const pages = Math.max(1, Math.ceil(total / perPage));
  if (pages <= 1) return null;
  const href = (target: number) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) if (value) params.set(key, value);
    if (target > 1) params.set("page", String(target));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };
  const cls = "inline-flex h-9 items-center gap-1 rounded-sm border border-ink-300 bg-fibre-50 px-3 text-sm font-semibold hover:border-ink-900";
  return (
    <nav aria-label="Pagination" className="mt-6 flex items-center justify-between">
      {page > 1 ? (
        <Link href={href(page - 1)} className={cls}>
          <ChevronLeft className="size-4" aria-hidden="true" /> Previous
        </Link>
      ) : (
        <span />
      )}
      <p className="text-sm text-ink-600">
        Page {page} of {pages} · {total} total
      </p>
      {page < pages ? (
        <Link href={href(page + 1)} className={cls}>
          Next <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}

/** Parses ?page= safely. */
export function pageParam(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value;
  return Math.max(1, Math.min(10_000, Number.parseInt(raw ?? "1", 10) || 1));
}

export function stringParam(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw?.trim() ? raw.trim().slice(0, 120) : undefined;
}

/** Escapes a search term for PostgREST `ilike` filters inside `or(...)`. */
export function ilikeTerm(term: string): string {
  return `%${term.replace(/[%_\\,()*]/g, " ").trim()}%`;
}
