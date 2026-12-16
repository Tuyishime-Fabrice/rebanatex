#!/usr/bin/env node
/**
 * Reports interface-translation coverage for every dictionary in
 * src/messages against English: missing keys, extra keys and ICU placeholders
 * that differ. Exit code 1 when a dictionary has placeholder mismatches or
 * extra keys (errors); missing keys are reported but allowed, because they
 * fall back to English at runtime.
 *
 *   npm run i18n:check            # summary
 *   npm run i18n:check -- --list  # also list missing keys
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const dir = join(import.meta.dirname, "..", "src", "messages");
const listMissing = process.argv.includes("--list");

function flatten(value, prefix = "", out = {}) {
  for (const [key, child] of Object.entries(value)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (child && typeof child === "object") flatten(child, path, out);
    else out[path] = String(child);
  }
  return out;
}
const placeholders = (text) => [...text.matchAll(/\{(\w+)[,}]|<(\w+)>/g)].map((m) => m[1] ?? `<${m[2]}>`).sort().join(",");

const en = flatten(JSON.parse(readFileSync(join(dir, "en.json"), "utf8")));
const total = Object.keys(en).length;
let failed = false;

for (const file of readdirSync(dir).filter((name) => name.endsWith(".json") && name !== "en.json").sort()) {
  const dict = flatten(JSON.parse(readFileSync(join(dir, file), "utf8")));
  const missing = Object.keys(en).filter((key) => !dict[key]);
  const extra = Object.keys(dict).filter((key) => !(key in en));
  const mismatched = Object.keys(dict).filter((key) => key in en && dict[key] && placeholders(dict[key]) !== placeholders(en[key]));
  const covered = total - missing.length;
  console.log(`${file.padEnd(10)} ${covered}/${total} keys (${Math.round((covered / total) * 100)}%)`);
  if (extra.length) console.log(`  extra keys (not in en.json): ${extra.join(", ")}`);
  if (mismatched.length) console.log(`  placeholder mismatch: ${mismatched.join(", ")}`);
  if (listMissing && missing.length) console.log(`  missing:\n    ${missing.join("\n    ")}`);
  if (extra.length || mismatched.length) failed = true;
}
process.exit(failed ? 1 : 0);
