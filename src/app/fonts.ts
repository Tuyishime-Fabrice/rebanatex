import { Fraunces, Manrope } from "next/font/google";

/** Provisional brand typefaces (replace here to match the Figma file). */
export const headingFont = Fraunces({
  subsets: ["latin", "latin-ext"],
  variable: "--font-heading",
  display: "swap",
  axes: ["opsz", "SOFT"],
});

export const bodyFont = Manrope({
  subsets: ["latin", "latin-ext"],
  variable: "--font-body",
  display: "swap",
});
