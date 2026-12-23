/** Shapes of the website content kept in src/content (and read by the public pages). */

export interface SiteSettings {
  companyName: string;
  legalName: string | null;
  contactEmail: string | null;
  salesEmail: string | null;
  careersEmail: string | null;
  phone: string | null;
  whatsappNumber: string | null;
  streetAddress: string | null;
  city: string | null;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
  mapEmbedUrl: string | null;
  social: { label: "Facebook" | "Instagram" | "LinkedIn" | "X" | "YouTube" | "TikTok"; url: string }[];
  logoPath: string | null;
  defaultOgImagePath: string | null;
  tagline: string | null;
  footerAbout: string | null;
  openingHours: string | null;
  addressNote: string | null;
  announcement: { text: string; label: string | null; href: string | null } | null;
  deliveryNote: string | null;
}

export interface NavItem {
  id: string;
  href: string;
  label: string;
  isExternal: boolean;
}

export type NavMenus = Record<"header" | "footer-company" | "footer-products" | "footer-support" | "legal", NavItem[]>;

export interface PageSection {
  id: string;
  key: string;
  layout: "text-image" | "image-text" | "text" | "quote" | "cta" | "feature";
  imagePath: string | null;
  ctaHref: string | null;
  eyebrow: string | null;
  heading: string | null;
  body: string | null;
  ctaLabel: string | null;
  imageAlt: string | null;
}

export interface PageContent {
  key: string;
  /** false = draft: the page returns 404, and is left out of the footer and sitemap. Default true. */
  published?: boolean;
  title: string;
  eyebrow: string | null;
  subtitle: string | null;
  body: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  heroImagePath: string | null;
  ogImagePath: string | null;
  sections: PageSection[];
}

export interface ProcessStep {
  id: string;
  stepNumber: number;
  icon: string;
  imagePath: string | null;
  title: string;
  summary: string | null;
  description: string | null;
  imageAlt: string | null;
}

export interface CompanyValue {
  id: string;
  icon: string;
  title: string;
  description: string | null;
}

export interface Milestone {
  id: string;
  year: number;
  month: number | null;
  imagePath: string | null;
  title: string;
  description: string | null;
}

export interface TeamMember {
  id: string;
  fullName: string;
  photoPath: string | null;
  linkedinUrl: string | null;
  roleTitle: string;
  bio: string | null;
}

export interface ImpactMetric {
  id: string;
  value: number;
  unit: string | null;
  icon: string;
  source: string | null;
  asOfDate: string | null;
  label: string;
  description: string | null;
}

export interface BusinessService {
  id: string;
  slug: string;
  icon: string;
  imagePath: string | null;
  inquiryType: string;
  title: string;
  summary: string | null;
  description: string | null;
}

export interface Faq {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface Testimonial {
  id: string;
  authorName: string;
  authorTitle: string | null;
  organization: string | null;
  photoPath: string | null;
  quote: string;
}

export interface Partner {
  id: string;
  name: string;
  kind: string;
  logoPath: string | null;
  websiteUrl: string | null;
  year: number | null;
  description: string | null;
}
