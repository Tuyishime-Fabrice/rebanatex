import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/**
 * Finds a setting by its usual names, then under any prefix: Vercel's Storage
 * connection can add one (e.g. STORAGE_SUPABASE_URL), and newer Supabase
 * projects provide a "publishable" key instead of the anon key.
 */
function findEnv(names: string[]): string {
  for (const name of names) {
    const value = process.env[name]?.trim();
    if (value) return value;
  }
  for (const name of names) {
    const match = Object.keys(process.env).find((key) => key.endsWith(`_${name}`) && process.env[key]?.trim());
    if (match) return process.env[match]!.trim();
  }
  return "";
}

const publicSupabaseUrl = findEnv(["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_URL"]);
const publicSupabaseKey = findEnv([
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_ANON_KEY",
  "SUPABASE_PUBLISHABLE_KEY",
]);

const supabaseUrl = publicSupabaseUrl ? new URL(publicSupabaseUrl) : null;
const isLocalSupabase =
  supabaseUrl !== null && ["127.0.0.1", "localhost"].includes(supabaseUrl.hostname);

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  // Inlined into the build so every NEXT_PUBLIC_SUPABASE_* read sees the resolved values.
  env: {
    NEXT_PUBLIC_SUPABASE_URL: publicSupabaseUrl,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: publicSupabaseKey,
  },
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Server Function arguments include passwords and personal data: never echo them to the dev terminal.
  logging: { serverFunctions: false },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Public website content: refreshed hourly, invalidated immediately via
  // cache tags whenever an administrator publishes a change.
  cacheLife: {
    content: { stale: 300, revalidate: 3600, expire: 86400 },
  },
  images: {
    qualities: [70, 80, 90],
    formats: ["image/avif", "image/webp"],
    remotePatterns: supabaseUrl
      ? [
          {
            protocol: supabaseUrl.protocol.replace(":", "") as "http" | "https",
            hostname: supabaseUrl.hostname,
            port: supabaseUrl.port,
            pathname: "/storage/v1/object/public/**",
          },
        ]
      : [],
    // Only for a local Supabase stack during development.
    dangerouslyAllowLocalIP: isLocalSupabase && process.env.NODE_ENV !== "production"
      ? true
      : isLocalSupabase && process.env.ALLOW_LOCAL_SUPABASE_IMAGES === "true",
  },
  /**
   * Addresses from the previous rebanatex.rw site that no longer exist here.
   * Pages with the same address (/en/about, /en/process, /en/contact,
   * /en/sustainability, /en/products, /en/products/laptop-bag) need no rule:
   * the language routing already sends /en/... to the unprefixed page.
   */
  async redirects() {
    const moved: { from: string; to: string; permanent?: boolean }[] = [
      { from: "/products/bags", to: "/products?category=bags" },
      { from: "/products/shoes", to: "/products?category=footwear" },
      { from: "/products/banana-fabric", to: "/products/biodegradable-fabric" },
      { from: "/products/custom-orders", to: "/business?type=custom_product#inquiry" },
      { from: "/partners", to: "/about#partners" },
      { from: "/privacy-policy", to: "/privacy" },
      // Temporary until the Terms page is approved and published.
      { from: "/terms-of-service", to: "/privacy", permanent: false },
    ];
    // The old site also had French pages. While French is switched off here, send them to English.
    const frenchEnabled = (process.env.NEXT_PUBLIC_ENABLED_LOCALES ?? "").split(",").map((code) => code.trim()).includes("fr");
    return [
      ...moved.flatMap(({ from, to, permanent = true }) => [
        { source: `/en${from}`, destination: to, permanent },
        { source: `/fr${from}`, destination: frenchEnabled ? `/fr${to}` : to, permanent },
      ]),
      ...(frenchEnabled
        ? []
        : [
            { source: "/fr", destination: "/", permanent: false },
            { source: "/fr/:path*", destination: "/:path*", permanent: false },
          ]),
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default withNextIntl(nextConfig);
