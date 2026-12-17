import { Hanken_Grotesk, Inter } from "next/font/google";

/**
 * Typefaces from the Figma design: Cabinet Grotesk (headings) and Inter (body).
 *
 * Cabinet Grotesk is distributed by Fontshare (ITF Free Font License) and is
 * loaded from the Fontshare API (src/components/layout/brand-fonts.tsx).
 * Hanken Grotesk, a close grotesk, is the fallback while it loads. If the
 * repository becomes private, the licence allows self-hosting instead:
 * put CabinetGrotesk-Variable.woff2 (unmodified) in src/app/fonts/ and use
 *   localFont({ src: "./fonts/CabinetGrotesk-Variable.woff2", variable: "--font-heading", display: "swap", weight: "100 900" })
 */
export const headingFont = Hanken_Grotesk({
  subsets: ["latin", "latin-ext"],
  variable: "--font-heading",
  display: "swap",
});

export const bodyFont = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-body",
  display: "swap",
});
