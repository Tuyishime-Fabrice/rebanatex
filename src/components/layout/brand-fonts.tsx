/**
 * Cabinet Grotesk (the design's heading typeface) from the Fontshare API.
 *
 * The ITF Free Font License allows self-hosting only where the font files are
 * not publicly redistributed; this repository is public, so the files are not
 * committed and the font is served by Fontshare instead (also permitted by
 * the licence). Hanken Grotesk (src/app/fonts.ts) is the fallback while it
 * loads or if Fontshare is unavailable.
 */
export const FONTSHARE_CSS = "https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@500,700&display=swap";

export function BrandFonts() {
  return (
    <>
      <link rel="preconnect" href="https://api.fontshare.com" />
      <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="anonymous" />
      <link rel="stylesheet" href={FONTSHARE_CSS} precedence="default" />
    </>
  );
}
