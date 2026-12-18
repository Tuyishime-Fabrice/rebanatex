import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/ui";
import { COLLECTIONS, CONTENT_GROUP_LABELS, type CollectionConfig } from "@/lib/admin/collections";
import { can } from "@/lib/auth/permissions";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = { title: "News & gallery" };

export default async function ContentHubPage() {
  const session = await requireStaff();
  const visible = COLLECTIONS.filter((collection) => can(session.roles, collection.capability));
  const groups = (Object.keys(CONTENT_GROUP_LABELS) as CollectionConfig["group"][])
    .map((group) => ({ group, items: visible.filter((collection) => collection.group === group) }))
    .filter((entry) => entry.items.length);
  return (
    <>
      <PageHeader title="Catalogue, news & gallery" description="Products, news posts, gallery photos and job openings are managed here and appear on the website as soon as they are saved. Page text, team, partners and contact details are part of the website code." />
      <div className="space-y-10">
        {groups.map(({ group, items }) => (
          <section key={group} aria-labelledby={`group-${group}`}>
            <h2 id={`group-${group}`} className="mb-3 font-sans text-sm font-semibold tracking-wide text-ink-600 uppercase">
              {CONTENT_GROUP_LABELS[group]}
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((collection) => (
                <li key={collection.key}>
                  <Link href={`/admin/content/${collection.key}`} className="block h-full border border-ink-900/10 bg-fibre-50 p-5 transition-colors hover:border-ink-900/40">
                    <p className="font-semibold">{collection.label}</p>
                    <p className="mt-1 text-sm text-ink-600">{collection.description}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
