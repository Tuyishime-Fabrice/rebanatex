import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/admin/action-button";
import { CollectionForm } from "@/components/admin/collection-form";
import { ProductImagesPanel, ProductSpecsPanel } from "@/components/admin/product-panels";
import { PageHeader } from "@/components/admin/ui";
import { deleteCollectionItem } from "@/lib/actions/admin/collections";
import { getCollection } from "@/lib/admin/collections";
import { loadCollectionItem } from "@/lib/admin/collection-data";
import { collectionFormProps } from "@/lib/admin/collection-form-props";
import { formatDateTime } from "@/lib/admin/format";
import { requireStaff } from "@/lib/auth/session";
import { localizedPath } from "@/lib/seo";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Edit" };

export default async function EditCollectionItemPage({ params }: PageProps<"/admin/content/[collection]/[id]">) {
  const { collection: key, id } = await params;
  const collection = getCollection(key);
  if (!collection || !/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const session = await requireStaff(collection.capability);
  const supabase = await createSupabaseServerClient();
  const item = await loadCollectionItem(supabase, collection, id);
  if (!item) notFound();
  const props = await collectionFormProps(supabase, session, collection, id);
  const defaultLocale = props.languages.find((language) => language.isDefault)?.code ?? "en";
  const title = String((collection.title.source === "base" ? item.row : item.translations[defaultLocale])?.[collection.title.field] ?? `Edit ${collection.singular}`);
  const isLive =
    (item.row.status === undefined || item.row.status === "published" || item.row.status === "open") && item.row.is_published !== false && item.row.is_visible !== false;
  const publicUrl = collection.publicPath && isLive ? localizedPath(defaultLocale, collection.publicPath.replace("{slug}", String(item.row.slug ?? ""))) : null;

  return (
    <>
      <PageHeader
        back={{ href: `/admin/content/${collection.key}`, label: collection.label }}
        title={title}
        description={`Last updated ${formatDateTime(item.row.updated_at as string | null)}`}
        actions={
          collection.canDelete ? (
            <ActionButton
              action={deleteCollectionItem.bind(null, collection.key, id)}
              variant="danger"
              redirectTo={`/admin/content/${collection.key}`}
              successMessage="Deleted"
              confirm={{
                title: `Delete this ${collection.singular}?`,
                body: `“${title}” and all its translations will be permanently deleted. This cannot be undone.`,
                confirmLabel: "Delete",
                danger: true,
              }}
            >
              Delete
            </ActionButton>
          ) : null
        }
      />
      <div className="space-y-6">
        <CollectionForm collectionKey={collection.key} itemId={id} base={item.row} translations={item.translations} publicUrl={publicUrl} {...props} />
        {collection.key === "products" ? (
          <>
            <ProductImagesPanel productId={id} />
            <ProductSpecsPanel productId={id} languages={props.languages} />
          </>
        ) : null}
      </div>
    </>
  );
}
