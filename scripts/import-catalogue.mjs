#!/usr/bin/env node
/**
 * Adds the RE-BANATEX catalogue (scripts/catalogue.json, photos in
 * scripts/catalogue/) to a Supabase database through the normal product
 * tables, so the products can then be edited in the dashboard.
 *
 *   node scripts/import-catalogue.mjs [--env .env.production.local] [--dry-run]
 *
 * - Categories and products are matched by slug. Existing ones are never
 *   changed, so edits made in the dashboard are safe; a product that has no
 *   photos yet gets the catalogue photos.
 * - Photos are uploaded to the product-images bucket as WebP.
 * Uses the service-role key: run it only from a trusted machine, and against
 * production only after approval.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";

const args = Object.fromEntries(
  process.argv.slice(2).reduce((pairs, value, index, all) => {
    if (value.startsWith("--")) pairs.push([value.slice(2), all[index + 1] && !all[index + 1].startsWith("--") ? all[index + 1] : "true"]);
    return pairs;
  }, []),
);
const envFile = args.env ?? ".env.local";
if (existsSync(envFile)) process.loadEnvFile(envFile);
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY;
if (!url || !serviceKey) {
  console.error(`NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required (looked in ${envFile}).`);
  process.exit(1);
}
const dryRun = args["dry-run"] === "true";
const supabase = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
const catalogue = JSON.parse(readFileSync("scripts/catalogue.json", "utf8"));
const summary = { categories: 0, products: 0, photos: 0, kept: 0 };
const fail = (label, error) => {
  throw new Error(`${label}: ${error.message}`);
};

console.log(`${dryRun ? "[dry run] " : ""}Importing into ${new URL(url).host}`);

const categoryIds = new Map();
for (const category of catalogue.categories) {
  const { data: existing, error } = await supabase.from("product_categories").select("id").eq("slug", category.slug).maybeSingle();
  if (error) fail(`category ${category.slug}`, error);
  if (existing) {
    categoryIds.set(category.slug, existing.id);
    console.log(`  - category ${category.slug}: exists, kept`);
    continue;
  }
  summary.categories += 1;
  console.log(`  + category ${category.slug}`);
  if (dryRun) continue;
  const { data: created, error: insertError } = await supabase.from("product_categories").insert({ slug: category.slug, sort_order: category.sort_order }).select("id").single();
  if (insertError) fail(`category ${category.slug}`, insertError);
  categoryIds.set(category.slug, created.id);
  const { error: trError } = await supabase
    .from("product_category_translations")
    .insert({ category_id: created.id, locale: "en", name: category.name, description: category.description });
  if (trError) fail(`category ${category.slug}`, trError);
}

async function uploadPhotos(productId, product) {
  for (const [index, image] of product.images.entries()) {
    const source = readFileSync(join("scripts/catalogue", image.file));
    const { data: buffer, info } = await sharp(source).webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
    const path = `catalogue/${image.file}`;
    summary.photos += 1;
    console.log(`    photo ${image.file} (${info.width}×${info.height})`);
    if (dryRun) continue;
    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(path, buffer, { contentType: "image/webp", cacheControl: "31536000", upsert: true });
    if (uploadError) fail(`photo ${image.file}`, uploadError);
    await supabase
      .from("media_assets")
      .upsert(
        { bucket: "product-images", path, file_name: image.file, mime_type: "image/webp", size_bytes: buffer.length, width: info.width, height: info.height, alt_text: image.alt },
        { onConflict: "bucket,path" },
      );
    const { error: imageError } = await supabase.from("product_images").insert({
      product_id: productId,
      storage_path: `product-images/${path}`,
      alt_text: image.alt,
      width: info.width,
      height: info.height,
      is_primary: index === 0,
      sort_order: index,
    });
    if (imageError) fail(`photo ${image.file}`, imageError);
  }
}

for (const product of catalogue.products) {
  const { data: existing, error } = await supabase.from("products").select("id, product_images(id)").eq("slug", product.slug).maybeSingle();
  if (error) fail(`product ${product.slug}`, error);
  if (existing) {
    summary.kept += 1;
    if (existing.product_images.length) {
      console.log(`  - product ${product.slug}: exists, kept`);
    } else {
      console.log(`  - product ${product.slug}: exists without photos, adding photos`);
      await uploadPhotos(existing.id, product);
    }
    continue;
  }
  summary.products += 1;
  console.log(`  + product ${product.slug}`);
  if (dryRun) {
    await uploadPhotos(null, product);
    continue;
  }
  const { data: created, error: insertError } = await supabase
    .from("products")
    .insert({
      slug: product.slug,
      category_id: categoryIds.get(product.category) ?? null,
      status: "published",
      price_type: product.price_type,
      price: product.price,
      currency: product.currency,
      unit: product.unit,
      is_featured: product.is_featured,
      sort_order: product.sort_order,
    })
    .select("id")
    .single();
  if (insertError) fail(`product ${product.slug}`, insertError);
  const { error: trError } = await supabase.from("product_translations").insert({
    product_id: created.id,
    locale: "en",
    name: product.name,
    short_description: product.short_description,
    description: product.description,
    material: product.material,
    highlights: product.highlights,
    tags: product.tags,
  });
  if (trError) fail(`product ${product.slug}`, trError);
  for (const [index, spec] of product.specifications.entries()) {
    const { data: row, error: specError } = await supabase.from("product_specifications").insert({ product_id: created.id, sort_order: index + 1 }).select("id").single();
    if (specError) fail(`product ${product.slug} specification`, specError);
    await supabase.from("product_specification_translations").insert({ specification_id: row.id, locale: "en", label: spec.label, value: spec.value });
  }
  await uploadPhotos(created.id, product);
}

console.log(
  `\n${dryRun ? "[dry run] " : ""}${summary.categories} categories and ${summary.products} products added, ${summary.photos} photos, ${summary.kept} existing products kept.`,
);
