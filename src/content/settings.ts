/**
 * Company details, announcement bar and menus.
 *
 * Website content lives in code: edit this file and redeploy to change it.
 * Images are in public/images. Products, orders, inquiries, news, gallery and
 * careers stay in Supabase and are managed from the dashboard (/admin).
 */
import type { NavMenus, SiteSettings } from "@/lib/content/types";

export const siteSettings: SiteSettings = {
  companyName: "RE-BANATEX",
  legalName: null,
  contactEmail: "info@rebanatex.rw",
  salesEmail: null,
  careersEmail: null,
  phone: "+250 795 451 751",
  whatsappNumber: null,
  streetAddress: null,
  city: "Kigali",
  country: "Rwanda",
  latitude: null,
  longitude: null,
  mapEmbedUrl: null,
  social: [
    { label: "Facebook", url: "https://www.facebook.com/profile.php?id=61553752211427" },
    { label: "X", url: "https://x.com/rebanatex" },
    { label: "Instagram", url: "https://www.instagram.com/rebanatex" },
    { label: "LinkedIn", url: "https://www.linkedin.com/company/rebanatex" },
  ],
  logoPath: "/images/logo.webp",
  defaultOgImagePath: null,
  tagline: "Sustainable textiles from banana fibre, made in Rwanda.",
  footerAbout: "RE-BANATEX turns banana stems, an agricultural by-product, into natural fibre, fabric and finished textile products, made in Rwanda.",
  openingHours: null,
  addressNote: null,
  announcement: {
    text: "Hand-woven in Kigali from banana stems that would otherwise be burned.",
    label: "Shop the collection",
    href: "/products",
  },
  deliveryNote: "Delivery for free in Kigali only from Monday to Friday.",
};

export const navigation: NavMenus = {
  header: [
    {
      id: "header-1",
      href: "/",
      label: "Home",
      isExternal: false,
    },
    {
      id: "header-2",
      href: "/products",
      label: "Shop",
      isExternal: false,
    },
    {
      id: "header-3",
      href: "/materials",
      label: "Materials",
      isExternal: false,
    },
    {
      id: "header-4",
      href: "/process",
      label: "Process",
      isExternal: false,
    },
    {
      id: "header-5",
      href: "/about",
      label: "About",
      isExternal: false,
    },
  ],
  "footer-company": [
    {
      id: "footer-company-1",
      href: "/about",
      label: "About us",
      isExternal: false,
    },
    {
      id: "footer-company-2",
      href: "/process",
      label: "Our process",
      isExternal: false,
    },
    {
      id: "footer-company-3",
      href: "/sustainability",
      label: "Sustainability",
      isExternal: false,
    },
    {
      id: "footer-company-4",
      href: "/careers",
      label: "Careers",
      isExternal: false,
    },
    {
      id: "footer-company-5",
      href: "/faq",
      label: "FAQ",
      isExternal: false,
    },
  ],
  "footer-products": [
    {
      id: "footer-products-1",
      href: "/products",
      label: "All products",
      isExternal: false,
    },
    {
      id: "footer-products-2",
      href: "/products?category=bags",
      label: "Bags",
      isExternal: false,
    },
    {
      id: "footer-products-3",
      href: "/products?category=footwear",
      label: "Shoes",
      isExternal: false,
    },
    {
      id: "footer-products-4",
      href: "/materials",
      label: "Banana fabric",
      isExternal: false,
    },
    {
      id: "footer-products-5",
      href: "/business?type=custom_product#inquiry",
      label: "Custom orders",
      isExternal: false,
    },
  ],
  "footer-support": [],
  legal: [
    {
      id: "legal-1",
      href: "/privacy",
      label: "Privacy policy",
      isExternal: false,
    },
  ],
};
