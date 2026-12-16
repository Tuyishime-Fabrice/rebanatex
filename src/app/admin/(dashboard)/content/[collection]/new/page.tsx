import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionForm } from "@/components/admin/collection-form";
import { PageHeader } from "@/components/admin/ui";
import { getCollection } from "@/lib/admin/collections";
import { collectionFormProps } from "@/lib/admin/collection-form-props";
import { requireStaff } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "New item" };

export default async function NewCollectionItemPage({ params }: PageProps<"/admin/content/[collection]/new">) {
  const { collection: key } = await params;
  const collection = getCollection(key);
  if (!collection || !collection.canCreate) notFound();
  const session = await requireStaff(collection.capability);
  const supabase = await createSupabaseServerClient();
  const props = await collectionFormProps(supabase, session, collection, null);
  return (
    <>
      <PageHeader back={{ href: `/admin/content/${collection.key}`, label: collection.label }} title={`New ${collection.singular}`} description={collection.description} />
      <CollectionForm collectionKey={collection.key} itemId={null} base={{}} translations={{}} {...props} />
    </>
  );
}
