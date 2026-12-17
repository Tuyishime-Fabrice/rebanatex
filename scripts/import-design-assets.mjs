#!/usr/bin/env node
/**
 * Imports the photographs and logo from the RE-BANATEX Figma design into
 * Supabase Storage and places them on the website.
 *
 *   node scripts/import-design-assets.mjs --manifest path/to/manifest.json [--env .env.local] [--force] [--dry-run]
 *
 * The manifest lists each image: where to download it (Figma asset links
 * expire after 7 days), which bucket it belongs in, its alt text and where it
 * goes on the site:
 *   { "url": "...", "file": "abc.png", "bucket": "media", "alt": "...",
 *     "targets": [{ "type": "page", "key": "home" }, ...] }
 * Target types: page (hero image), section (page + key), setting (field),
 * process_step (step number), product_image (slug + order), team (name).
 *
 * Downloads are cached in .design-assets/ (git-ignored), so later runs (for
 * example against production) work without the Figma links. Existing images
 * are never replaced unless --force is given; missing targets are skipped.
 * Uses the service-role key: run it only from a trusted machine.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";

const args = Object.fromEntries(
  process.argv.slice(2).reduce((pairs, value, index, all) => {
    if (value.startsWith("--")) pairs.push([value.slice(2), all[index + 1] && !all[index + 1].startsWith("--") ? all[index + 1] : "true"]);
    return pairs;
  }, []),
);
if (!args.manifest) {
  console.error("Usage: node scripts/import-design-assets.mjs --manifest manifest.json [--env .env.local] [--force] [--dry-run]");
  process.exit(1);
}
const envFile = args.env ?? ".env.local";
if (existsSync(envFile)) process.loadEnvFile(envFile);
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error(`NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required (looked in ${envFile}).`);
  process.exit(1);
}
const force = args.force === "true";
const dryRun = args["dry-run"] === "true";
const supabase = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
const BUCKETS = new Set(["media", "product-images", "gallery", "team"]);
// Figma exports are often 4000 px, 10+ MB images (and ".png" files may really be JPEG):
// every image is auto-rotated, resized to fit and re-encoded as WebP before upload.
const MAX_SIZE = { media: 2400, "product-images": 2000, gallery: 2400, team: 1200 };
const cacheDir = ".design-assets";
mkdirSync(cacheDir, { recursive: true });

const manifest = JSON.parse(readFileSync(args.manifest, "utf8"));
const summary = { uploaded: 0, placed: 0, kept: 0, missing: 0, failed: 0 };

async function optimise(buffer, bucket) {
  const max = MAX_SIZE[bucket] ?? 2000;
  const { data, info } = await sharp(buffer, { failOn: "error" })
    .rotate()
    .resize({ width: max, height: max, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer({ resolveWithObject: true });
  return { buffer: data, width: info.width, height: info.height };
}

async function download(asset) {
  const cached = join(cacheDir, asset.file.replace(/[^A-Za-z0-9._-]/g, "_"));
  if (existsSync(cached)) return readFileSync(cached);
  const response = await fetch(asset.url);
  if (!response.ok) throw new Error(`download failed (${response.status}); Figma links expire after 7 days`);
  const buffer = Buffer.from(await response.arrayBuffer());
  writeFileSync(cached, buffer);
  return buffer;
}

/** Sets column = value on one row when it is empty (or always with --force). */
async function place(table, column, value, match, label) {
  const { data, error } = await supabase.from(table).select(column).match(match).limit(1).maybeSingle();
  if (error) throw new Error(`${label}: ${error.message}`);
  if (!data) {
    summary.missing += 1;
    console.log(`  - ${label}: not found, skipped`);
    return;
  }
  if (data[column] && !force) {
    summary.kept += 1;
    console.log(`  - ${label}: already has an image, kept`);
    return;
  }
  if (!dryRun) {
    const { error: updateError } = await supabase.from(table).update({ [column]: value }).match(match);
    if (updateError) throw new Error(`${label}: ${updateError.message}`);
  }
  summary.placed += 1;
  console.log(`  ✓ ${label}`);
}

async function applyTarget(target, stored, asset, size) {
  switch (target.type) {
    case "page":
      return place("pages", "hero_image_path", stored, { key: target.key }, `page ${target.key} hero`);
    case "setting":
      return place("site_settings", target.field, stored, { id: true }, `site setting ${target.field}`);
    case "process_step":
      return place("process_steps", "image_path", stored, { step_number: target.step }, `process step ${target.step}`);
    case "team":
      return place("team_members", "photo_path", stored, { full_name: target.name }, `team member ${target.name}`);
    case "section": {
      const { data: page } = await supabase.from("pages").select("id").eq("key", target.page).maybeSingle();
      if (!page) {
        summary.missing += 1;
        return console.log(`  - section ${target.page}/${target.key}: page not found, skipped`);
      }
      return place("page_sections", "image_path", stored, { page_id: page.id, key: target.key }, `section ${target.page}/${target.key}`);
    }
    case "product_image": {
      const label = `product ${target.slug} image ${target.order}`;
      const { data: product } = await supabase.from("products").select("id").eq("slug", target.slug).maybeSingle();
      if (!product) {
        summary.missing += 1;
        return console.log(`  - ${label}: product not found, skipped`);
      }
      const { data: existing } = await supabase.from("product_images").select("id, storage_path, is_primary").eq("product_id", product.id);
      if (existing?.some((image) => image.storage_path === stored)) {
        summary.kept += 1;
        return console.log(`  - ${label}: already attached`);
      }
      if (existing?.length && target.order === 0 && !force) {
        summary.kept += 1;
        return console.log(`  - ${label}: product already has images, kept`);
      }
      if (!dryRun) {
        const primary = target.order === 0 && !existing?.some((image) => image.is_primary);
        const { error } = await supabase.from("product_images").insert({
          product_id: product.id,
          storage_path: stored,
          alt_text: asset.alt?.slice(0, 200) ?? null,
          width: size.width,
          height: size.height,
          is_primary: primary || (!existing?.length && target.order === 0),
          sort_order: target.order,
        });
        if (error) throw new Error(`${label}: ${error.message}`);
      }
      summary.placed += 1;
      return console.log(`  ✓ ${label}`);
    }
    default:
      throw new Error(`unknown target type ${target.type}`);
  }
}

for (const asset of manifest.assets ?? []) {
  console.log(`${asset.file} → ${asset.bucket}`);
  try {
    if (!BUCKETS.has(asset.bucket)) throw new Error(`bucket ${asset.bucket} is not a public image bucket`);
    const original = await download(asset);
    const optimised = await optimise(original, asset.bucket);
    const buffer = optimised.buffer;
    const type = "image/webp";
    const hash = createHash("sha256").update(original).digest("hex").slice(0, 16);
    const path = `design/${hash}.webp`;
    const stored = `${asset.bucket}/${path}`;
    const size = { width: optimised.width, height: optimised.height };
    console.log(`  ${(original.length / 1048576).toFixed(1)} MB → ${(buffer.length / 1048576).toFixed(2)} MB WebP (${size.width}×${size.height})`);
    if (!dryRun) {
      const { error } = await supabase.storage.from(asset.bucket).upload(path, buffer, { contentType: type, cacheControl: "31536000", upsert: true });
      if (error) throw new Error(`upload: ${error.message}`);
      const { error: mediaError } = await supabase
        .from("media_assets")
        .upsert(
          { bucket: asset.bucket, path, file_name: asset.file.replace(/\.\w+$/, ".webp"), mime_type: type, size_bytes: buffer.length, width: size.width, height: size.height, alt_text: asset.alt?.slice(0, 200) ?? null },
          { onConflict: "bucket,path" },
        );
      if (mediaError) throw new Error(`media library: ${mediaError.message}`);
    }
    summary.uploaded += 1;
    for (const target of asset.targets ?? []) await applyTarget(target, stored, asset, size);
  } catch (error) {
    summary.failed += 1;
    console.error(`  ✗ ${error.message}`);
  }
}

console.log(`\n${dryRun ? "[dry run] " : ""}${summary.uploaded} images uploaded, ${summary.placed} placed, ${summary.kept} kept as they were, ${summary.missing} targets not found, ${summary.failed} failed.`);
if (!dryRun && summary.placed) console.log("Public pages refresh within 15 minutes, or immediately after any save in the dashboard.");
process.exit(summary.failed ? 1 : 0);
