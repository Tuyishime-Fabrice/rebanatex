import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";

/**
 * Production allows crawling of the public site only. Preview deployments
 * (Vercel preview/development) are kept out of search engines entirely.
 */
export default function robots(): MetadataRoute.Robots {
  const isProduction = !process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production";
  if (!isProduction) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: ["/", "/api/og/"], disallow: ["/admin", "/api/", "/quote", "/*/quote"] },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
