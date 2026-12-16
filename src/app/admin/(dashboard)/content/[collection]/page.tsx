import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Plus } from "lucide-react";
import { FilterBar } from "@/components/admin/filter-bar";
import { AdminPagination, EmptyRow, PageHeader, StatusBadge, Table, pageParam, stringParam } from "@/components/admin/ui";
import { buttonClasses } from "@/components/ui/button";
import { getCollection } from "@/lib/admin/collections";
import { loadCollectionList, loadRelationOptions } from "@/lib/admin/collection-data";
import { formatDateTime, formatDay, humanize } from "@/lib/admin/format";
import { getAdminLanguages } from "@/lib/admin/languages";
import { requireStaff } from "@/lib/auth/session";
import { publicStorageUrl } from "@/lib/storage";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Content" };
const PER_PAGE = 50;

export default async function CollectionListPage({ params, searchParams }: PageProps<"/admin/content/[collection]">) {
  const { collection: key } = await params;
  const collection = getCollection(key);
  if (!collection) notFound();
  await requireStaff(collection.capability);
  const query = await searchParams;
  const q = stringParam(query.q)?.toLowerCase();
  const status = stringParam(query.status);
  const page = pageParam(query.page);

  const supabase = await createSupabaseServerClient();
  const languages = await getAdminLanguages(supabase);
  const defaultLocale = languages.find((language) => language.isDefault)?.code ?? "en";
  const { items, error } = await loadCollectionList(supabase, collection, defaultLocale);

  // Human-readable labels for relation columns.
  const relationLabels: Record<string, Map<string, string>> = {};
  for (const column of collection.listColumns) {
    const field = collection.fields.find((candidate) => candidate.name === column.field);
    if (field?.type === "relation" && field.relation) {
      relationLabels[field.name] = new Map((await loadRelationOptions(supabase, field.relation, defaultLocale)).map((option) => [option.value, option.label]));
    }
  }
  const statusField = collection.statusField ? collection.fields.find((field) => field.name === collection.statusField) : undefined;
  const statusOptions =
    statusField?.type === "relation" && statusField.relation
      ? await loadRelationOptions(supabase, statusField.relation, defaultLocale)
      : (statusField?.options ?? []).map((option) => ({ value: option.value, label: option.label }));

  const filtered = items.filter((item) => {
    if (status && collection.statusField && String(item.row[collection.statusField] ?? "") !== status) return false;
    if (q) {
      const haystack = [item.title, ...collection.listColumns.map((column) => String((column.source === "tr" ? item.translation : item.row)?.[column.field] ?? ""))].join(" ").toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
  const pageItems = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const otherLanguages = languages.filter((language) => !language.isDefault);

  return (
    <>
      <PageHeader
        back={{ href: "/admin/content", label: "Content library" }}
        title={collection.label}
        description={collection.description}
        actions={
          collection.canCreate ? (
            <Link href={`/admin/content/${collection.key}/new`} className={buttonClasses("primary", "sm")}>
              <Plus className="size-4" aria-hidden="true" /> New {collection.singular}
            </Link>
          ) : null
        }
      />
      <FilterBar
        basePath={`/admin/content/${collection.key}`}
        search={{ value: q, placeholder: `Search ${collection.label.toLowerCase()}` }}
        selects={statusField ? [{ name: "status", label: statusField.label, value: status, options: statusOptions }] : []}
      />
      {error ? <p role="alert" className="mb-4 text-sm text-danger-700">This list could not be loaded: {error}</p> : null}
      <Table>
        <thead>
          <tr>
            <th>Title</th>
            {collection.listColumns.map((column) => (
              <th key={column.field}>{column.label}</th>
            ))}
            {collection.translationTable && otherLanguages.length ? <th>Translations</th> : null}
            <th>Updated</th>
          </tr>
        </thead>
        <tbody>
          {pageItems.length ? (
            pageItems.map((item) => (
              <tr key={item.id}>
                <td>
                  <Link href={`/admin/content/${collection.key}/${item.id}`} className="font-semibold text-forest-700 hover:underline">
                    {item.title}
                  </Link>
                </td>
                {collection.listColumns.map((column) => {
                  const raw = (column.source === "tr" ? item.translation : item.row)?.[column.field];
                  const relation = relationLabels[column.field];
                  let cell: React.ReactNode = raw === null || raw === undefined || raw === "" ? "—" : String(raw);
                  if (relation && typeof raw === "string") cell = relation.get(raw) ?? "—";
                  else if (column.kind === "badge" && typeof raw === "string") cell = <StatusBadge status={raw} />;
                  else if (column.kind === "bool") cell = raw ? <Check className="size-4 text-forest-700" aria-label="Yes" /> : <span className="text-ink-400">No</span>;
                  else if (column.kind === "date") cell = formatDay(raw as string | null);
                  else if (column.kind === "datetime") cell = formatDateTime(raw as string | null);
                  else if (column.kind === "image") {
                    const url = publicStorageUrl(raw as string | null);
                    // eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail
                    cell = url ? <img src={url} alt="" className="size-10 object-cover" /> : <span className="text-ink-400">—</span>;
                  } else if (column.kind === "text" && typeof raw === "string") cell = humanize(raw);
                  return <td key={column.field}>{cell}</td>;
                })}
                {collection.translationTable && otherLanguages.length ? (
                  <td className="text-xs">
                    {otherLanguages.map((language) => (
                      <span key={language.code} className={item.locales.includes(language.code) ? "mr-2 font-semibold text-forest-700" : "mr-2 text-ink-400 line-through"} title={language.name}>
                        {language.code.toUpperCase()}
                      </span>
                    ))}
                  </td>
                ) : null}
                <td className="whitespace-nowrap text-ink-600">{formatDateTime(item.row.updated_at as string | null)}</td>
              </tr>
            ))
          ) : (
            <EmptyRow colSpan={collection.listColumns.length + 3}>{q || status ? "Nothing matches these filters." : `No ${collection.label.toLowerCase()} yet.`}</EmptyRow>
          )}
        </tbody>
      </Table>
      <AdminPagination page={page} total={filtered.length} perPage={PER_PAGE} basePath={`/admin/content/${collection.key}`} query={{ q, status }} />
    </>
  );
}
