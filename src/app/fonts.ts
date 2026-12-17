import { Hanken_Grotesk, Inter } from "next/font/google";

/**
 * Typefaces from the Figma design: Cabinet Grotesk (headings) and Inter (body).
 *
 * Cabinet Grotesk is distributed by Fontshare (ITF Free Font License) and is
 * not on Google Fonts. Until its files are added, Hanken Grotesk — a close
 * grotesk — stands in. To switch: put CabinetGrotesk-Variable.woff2 in
 * src/app/fonts/ and replace headingFont with
 *   localFont({ src: "./fonts/CabinetGrotesk-Variable.woff2", variable: "--font-heading", display: "swap", weight: "100 900" })
 * (import localFont from "next/font/local").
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
