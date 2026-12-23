import { z } from "zod";

/**
 * Public configuration (safe in the browser). Values are inlined at build time
 * by Next.js, so they must be referenced explicitly.
 */
/**
 * The public address of the site. Set NEXT_PUBLIC_SITE_URL to override it;
 * otherwise production builds use https://rebanatex.rw and only local
 * development uses localhost. Canonical links, Open Graph URLs and images,
 * sitemap.xml, robots.txt and links in emails all come from this one value.
 */
export const PRODUCTION_SITE_URL = "https://rebanatex.rw";
const DEFAULT_SITE_URL = process.env.NODE_ENV === "production" ? PRODUCTION_SITE_URL : "http://localhost:3000";

/** Accepts "www.example.com" as well as "https://www.example.com"; falls back if unusable. */
function readSiteUrl(raw: string | undefined): string {
  const value = raw?.trim();
  if (!value) return DEFAULT_SITE_URL;
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  if (z.url().safeParse(withScheme).success) return withScheme;
  console.error("[env] NEXT_PUBLIC_SITE_URL is not a valid address; it is ignored.");
  return DEFAULT_SITE_URL;
}

/** A malformed value is ignored with a warning naming the variable, so it cannot crash the site. */
function readOptional(name: string, raw: string | undefined, schema: z.ZodType<string>): string | undefined {
  const value = raw?.trim();
  if (!value) return undefined;
  const parsed = schema.safeParse(value);
  if (parsed.success) return parsed.data;
  console.error(`[env] ${name} is set but invalid; it is ignored.`);
  return undefined;
}

export const publicEnv = {
  NEXT_PUBLIC_SITE_URL: readSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
  NEXT_PUBLIC_SUPABASE_URL: readOptional("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL, z.url()),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: readOptional("NEXT_PUBLIC_SUPABASE_ANON_KEY", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, z.string().min(20)),
};

export const siteUrl = publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");

/** True when the Supabase URL and anon key are configured. */
export function isSupabaseConfigured(): boolean {
  return Boolean(publicEnv.NEXT_PUBLIC_SUPABASE_URL && publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export function requireSupabasePublicEnv() {
  const url = publicEnv.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (see .env.example).",
    );
  }
  return { url, anonKey };
}
