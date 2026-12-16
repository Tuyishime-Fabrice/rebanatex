import { ImageResponse } from "next/og";
import { NextResponse } from "next/server";
import { routing } from "@/i18n/routing";
import { getSiteSettings } from "@/lib/content/site";
import { publicStorageUrl } from "@/lib/storage";

/**
 * Default social sharing image for pages without their own: the image
 * uploaded in Site settings, or a plain branded card generated from the
 * company name and tagline.
 */
export async function GET(_request: Request, { params }: RouteContext<"/api/og/[locale]">) {
  const { locale: requested } = await params;
  const locale = (routing.locales as readonly string[]).includes(requested) ? requested : routing.defaultLocale;
  const settings = await getSiteSettings(locale);
  const uploaded = publicStorageUrl(settings.defaultOgImagePath);
  if (uploaded) return NextResponse.redirect(uploaded, { status: 307, headers: { "Cache-Control": "public, max-age=3600" } });

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 80, background: "#17301f", color: "#faf8f3" }}>
        <div style={{ display: "flex", width: 120, height: 8, background: "#c4a873", marginBottom: 40 }} />
        <div style={{ display: "flex", fontSize: 88, fontWeight: 700, letterSpacing: -2 }}>{settings.companyName}</div>
        {settings.tagline ? <div style={{ display: "flex", fontSize: 40, marginTop: 24, color: "#e8dfcc", maxWidth: 960 }}>{settings.tagline}</div> : null}
      </div>
    ),
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } },
  );
}
