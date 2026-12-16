import { Panel } from "./ui";
import { ProductImagesManager, ProductSpecsEditor } from "./product-editors";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { FormLanguage } from "./collection-form";

export async function ProductImagesPanel({ productId }: { productId: string }) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("product_images").select("id, storage_path, alt_text, is_primary, sort_order").eq("product_id", productId).order("sort_order");
  return (
    <Panel title="Images">
      <ProductImagesManager productId={productId} images={(data ?? []).map((image) => ({ id: image.id, path: image.storage_path, alt: image.alt_text ?? "", isPrimary: image.is_primary, sortOrder: image.sort_order }))} />
    </Panel>
  );
}

export async function ProductSpecsPanel({ productId, languages }: { productId: string; languages: FormLanguage[] }) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("product_specifications").select("id, sort_order, product_specification_translations(locale, label, value)").eq("product_id", productId).order("sort_order");
  const specs = (data ?? []).map((spec) =>
    Object.fromEntries(spec.product_specification_translations.map((tr) => [tr.locale, { label: tr.label, value: tr.value }])),
  );
  return (
    <Panel title="Specifications">
      <ProductSpecsEditor productId={productId} languages={languages} initial={specs} />
    </Panel>
  );
}
