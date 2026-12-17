import { BrandFonts } from "@/components/layout/brand-fonts";
import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import { bodyFont, headingFont } from "../fonts";
import "../globals.css";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s · RE-BANATEX dashboard" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#17301f" };

/** Root layout for the staff dashboard (English only; not indexed). */
export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${headingFont.variable} ${bodyFont.variable}`}>
      <head>
        <BrandFonts />
      </head>
      <body className="min-h-dvh bg-fibre-100 font-sans text-ink-900 antialiased">
        <a href="#admin-main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-fibre-50 focus:px-4 focus:py-2">
          Skip to content
        </a>
        {children}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
