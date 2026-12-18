#!/usr/bin/env node
/**
 * Imports the photographs and logo from the RE-BANATEX Figma design into
 * Supabase Storage and places them on the website.
 *
 *   node scripts/import-design-assets.mjs --fig "RE-BANATEX — Website Redesign.fig" [--env .env.local] [--force] [--dry-run]
 *
 * The manifest (default: scripts/design-assets.json) lists each image: its
 * SHA-1, which bucket it belongs in, its alt text and where it goes on the site:
 *   { "file": "abc.png", "sha1": "…", "bucket": "media", "alt": "...",
 *     "targets": [{ "type": "page", "key": "home" }, ...] }
 * Images are read, in order, from the .design-assets/ cache, from the .fig
 * file given with --fig (Figma → File → Save local copy; every image inside
 * it is stored under its SHA-1), or from an optional "url" (Figma asset links
 * expire after 7 days). Every image is checked against its SHA-1.
 * Target types: page (hero image), section (page + key), setting (field),
 * process_step (step number), product_image (slug + order), team (name),
 * partner (name). An optional "maxSize" (px) overrides the bucket's size limit.
 *
 * Images are cached in .design-assets/ (git-ignored). Existing images
 * are never replaced unless --force is given; missing targets are skipped.
 * Uses the service-role key: run it only from a trusted machine.
 */
import { createHash } from "node:crypto";
import { closeSync, existsSync, fstatSync, mkdirSync, openSync, readFileSync, readSync, writeFileSync } from "node:fs";
import { inflateRawSync } from "node:zlib";
import { join } from "node:path";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";

const args = Object.fromEntries(
  process.argv.slice(2).reduce((pairs, value, index, all) => {
    if (value.startsWith("--")) pairs.push([value.slice(2), all[index + 1] && !all[index + 1].startsWith("--") ? all[index + 1] : "true"]);
    return pairs;
  }, []),
);
if (args.help) {
  console.log('Usage: node scripts/import-design-assets.mjs [--fig design.fig] [--manifest scripts/design-assets.json] [--env .env.local] [--force] [--dry-run]');
  process.exit(0);
}
const manifestPath = args.manifest ?? "scripts/design-assets.json";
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

const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const summary = { uploaded: 0, placed: 0, kept: 0, missing: 0, failed: 0 };

async function optimise(buffer, bucket, maxSize) {
  const max = maxSize ?? MAX_SIZE[bucket] ?? 2000;
  const { data, info } = await sharp(buffer, { failOn: "error" })
    .rotate()
    .resize({ width: max, height: max, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer({ resolveWithObject: true });
  return { buffer: data, width: info.width, height: info.height };
}

/**
 * Minimal reader for a .fig file, which is a zip archive whose images/ folder
 * holds every image under its SHA-1. Reads only the central directory up
 * front, then each requested entry on demand.
 */
function openFig(file) {
  const fd = openSync(file, "r");
  const size = fstatSync(fd).size;
  const read = (offset, length) => {
    const buffer = Buffer.alloc(length);
    readSync(fd, buffer, 0, length, offset);
    return buffer;
  };
  const tailLength = Math.min(size, 65_557);
  const tail = read(size - tailLength, tailLength);
  const eocd = tail.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (eocd < 0) throw new Error(`${file} is not a .fig (zip) file`);
  let count = tail.readUInt16LE(eocd + 10);
  let dirOffset = tail.readUInt32LE(eocd + 16);
  if (dirOffset === 0xffffffff || count === 0xffff) {
    const locator = tail.lastIndexOf(Buffer.from([0x50, 0x4b, 0x06, 0x07]), eocd);
    if (locator < 0) throw new Error("unsupported zip layout");
    const record = read(Number(tail.readBigUInt64LE(locator + 8)), 56);
    count = Number(record.readBigUInt64LE(32));
    dirOffset = Number(record.readBigUInt64LE(48));
  }
  const entries = new Map();
  let position = dirOffset;
  for (let index = 0; index < count; index += 1) {
    const header = read(position, 46);
    if (header.readUInt32LE(0) !== 0x02014b50) throw new Error("corrupt zip directory");
    const nameLength = header.readUInt16LE(28);
    const extraLength = header.readUInt16LE(30);
    const commentLength = header.readUInt16LE(32);
    const name = read(position + 46, nameLength).toString("utf8");
    let compressedSize = header.readUInt32LE(20);
    let localOffset = header.readUInt32LE(42);
    if (compressedSize === 0xffffffff || localOffset === 0xffffffff) {
      const extra = read(position + 46 + nameLength, extraLength);
      for (let at = 0; at + 4 <= extra.length; ) {
        const id = extra.readUInt16LE(at);
        const length = extra.readUInt16LE(at + 2);
        if (id === 1) {
          let field = at + 4;
          if (header.readUInt32LE(24) === 0xffffffff) field += 8;
          if (compressedSize === 0xffffffff) {
            compressedSize = Number(extra.readBigUInt64LE(field));
            field += 8;
          }
          if (localOffset === 0xffffffff) localOffset = Number(extra.readBigUInt64LE(field));
        }
        at += 4 + length;
      }
    }
    entries.set(name, { method: header.readUInt16LE(10), compressedSize, localOffset });
    position += 46 + nameLength + extraLength + commentLength;
  }
  return {
    image(sha1) {
      const entry = entries.get(`images/${sha1}`);
      if (!entry) return null;
      const local = read(entry.localOffset, 30);
      const start = entry.localOffset + 30 + local.readUInt16LE(26) + local.readUInt16LE(28);
      const data = read(start, entry.compressedSize);
      if (entry.method === 0) return data;
      if (entry.method === 8) return inflateRawSync(data);
      throw new Error(`unsupported compression method ${entry.method}`);
    },
    close: () => closeSync(fd),
  };
}
const fig = args.fig ? openFig(args.fig) : null;

function verified(buffer, asset) {
  if (asset.sha1 && createHash("sha1").update(buffer).digest("hex") !== asset.sha1) throw new Error("image does not match its SHA-1 in the manifest");
  return buffer;
}

async function download(asset) {
  const cached = join(cacheDir, asset.file.replace(/[^A-Za-z0-9._-]/g, "_"));
  if (existsSync(cached)) return verified(readFileSync(cached), asset);
  let buffer = fig && asset.sha1 ? fig.image(asset.sha1) : null;
  if (!buffer && asset.url) {
    const response = await fetch(asset.url);
    if (!response.ok) throw new Error(`download failed (${response.status}); Figma links expire after 7 days`);
    buffer = Buffer.from(await response.arrayBuffer());
  }
  if (!buffer) throw new Error(fig ? "image not found in the .fig file" : "not cached: pass the design's .fig file with --fig");
  verified(buffer, asset);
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
    case "partner":
      return place("partners", "logo_path", stored, { name: target.name }, `partner ${target.name}`);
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
    const optimised = await optimise(original, asset.bucket, asset.maxSize);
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
fig?.close();
process.exit(summary.failed ? 1 : 0);
