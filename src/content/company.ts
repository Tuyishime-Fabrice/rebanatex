/**
 * Process steps, values, team, partners, testimonials, services, FAQs, milestones and impact figures.
 *
 * Website content lives in code: edit this file and redeploy to change it.
 * Images are in public/images. Products, orders, inquiries, news, gallery and
 * careers stay in Supabase and are managed from the dashboard (/admin).
 */
import type { BusinessService, CompanyValue, Faq, ImpactMetric, Milestone, Partner, ProcessStep, TeamMember, Testimonial } from "@/lib/content/types";

export const processSteps: ProcessStep[] = [
  {
    id: "step-1",
    stepNumber: 1,
    icon: "sprout",
    imagePath: "/images/about-approach.webp",
    title: "Collecting banana stems",
    summary: "We buy discarded stems directly from local farmers — extra income for material that would otherwise be burned.",
    description: `Our process begins by partnering with local farmers to collect discarded banana stems — an abundant byproduct that is often burned or thrown away.

Instead of contributing to air pollution through burning, we divert these stems toward sustainable uses, supporting livelihoods along the way.

- **Supporting farmers** Extra income for material that would otherwise be wasted.
- **Reducing emissions** Fewer stems burned or dumped in the fields.`,
    imageAlt: null,
  },
  {
    id: "step-2",
    stepNumber: 2,
    icon: "cog",
    imagePath: "/images/about-hero.webp",
    title: "Extracting fibers",
    summary: "A custom extractor, engineered locally, separates strong fibers that are then dried in the sun — no chemicals.",
    description: `Collected stems come to our facility, where a custom fiber extractor separates strong, flexible fibers from the trunks.

The raw fibers are then hung in the sun to dry naturally, without chemicals.

- **Locally engineered** Designed by local mechanical engineers.
- **Natural sun drying** No chemicals or energy-intensive drying.`,
    imageAlt: null,
  },
  {
    id: "step-3",
    stepNumber: 3,
    icon: "spool",
    imagePath: "/images/process-3-hand-weaving.webp",
    title: "Hand weaving",
    summary: "Skilled artisans weave the sun-dried fibers into durable fabric using time-honoured techniques.",
    description: `Once sun-dried, the fibers are ready for careful hand weaving by our skilled artisans.

Time-honoured techniques create durable fabric with minimal environmental impact and celebrate local skill and culture.

- **Handcrafted quality** Each fabric woven manually with precision.
- **Cultural craftsmanship** Honouring local artistry and practice.`,
    imageAlt: null,
  },
  {
    id: "step-4",
    stepNumber: 4,
    icon: "shopping-bag",
    imagePath: "/images/home-intro.webp",
    title: "Making products",
    summary: "Local artisans turn the woven fabric into bags, shoes and accessories built to last.",
    description: `In the final phase, woven banana fabric is transformed into finished products by skilled local artisans.

This hands-on work supports local jobs and preserves traditional craft, offering a durable alternative to fast fashion.

- **Local artisan work** Skilled jobs and fair incomes.
- **Thoughtful design** Modern style built to last.`,
    imageAlt: null,
  },
];

export const companyValues: CompanyValue[] = [
  {
    id: "value-zero-waste",
    icon: "recycle",
    title: "Zero waste",
    description: "We use the stems that are discarded after every harvest.",
  },
  {
    id: "value-community",
    icon: "users",
    title: "Community",
    description: "Farmers and artisans earn from every piece we make.",
  },
  {
    id: "value-materials",
    icon: "leaf",
    title: "Materials",
    description: "Biodegradable by design, from fiber to finished product.",
  },
  {
    id: "value-craft",
    icon: "palette",
    title: "Craft",
    description: "Traditional Rwandan patterns, contemporary design.",
  },
  {
    id: "value-local",
    icon: "globe",
    title: "Local",
    description: "Engineered, woven and sewn in Rwanda.",
  },
];

export const teamMembers: TeamMember[] = [
  {
    id: "team-jonathan-shauri-kalibatha",
    fullName: "Jonathan Shauri Kalibatha",
    photoPath: "/images/team-jonathan-shauri-kalibatha.webp",
    linkedinUrl: null,
    roleTitle: "Founder & CEO",
    bio: null,
  },
  {
    id: "team-clement",
    fullName: "Clement",
    photoPath: "/images/team-clement.webp",
    linkedinUrl: null,
    roleTitle: "Head of Production",
    bio: null,
  },
  {
    id: "team-prosper",
    fullName: "Prosper",
    photoPath: "/images/team-prosper.webp",
    linkedinUrl: null,
    roleTitle: "Design Director",
    bio: null,
  },
  {
    id: "team-sidhart-bohra",
    fullName: "Sidhart Bohra",
    photoPath: "/images/team-sidhart-bohra.webp",
    linkedinUrl: null,
    roleTitle: "Chief of Finance",
    bio: null,
  },
];

/** Publish only partners RE-BANATEX has confirmed (all 12 below were confirmed on 18 December 2026). */
export const partners: Partner[] = [
  {
    id: "partner-inkomoko",
    name: "Inkomoko",
    kind: "partner",
    logoPath: "/images/partner-inkomoko.webp",
    websiteUrl: null,
    year: null,
    description: null,
  },
  {
    id: "partner-undp",
    name: "UNDP",
    kind: "partner",
    logoPath: "/images/partner-undp.webp",
    websiteUrl: null,
    year: null,
    description: null,
  },
  {
    id: "partner-ministry-of-ict-and-innovation-republic-of-rwanda",
    name: "Ministry of ICT and Innovation (Republic of Rwanda)",
    kind: "partner",
    logoPath: "/images/partner-ministry-of-ict-and-innovation-republic-of-rwanda.webp",
    websiteUrl: null,
    year: null,
    description: null,
  },
  {
    id: "partner-humana-people-to-people",
    name: "Humana People to People",
    kind: "partner",
    logoPath: "/images/partner-humana-people-to-people.webp",
    websiteUrl: null,
    year: null,
    description: null,
  },
  {
    id: "partner-mazi-clothing",
    name: "Mazi Clothing",
    kind: "partner",
    logoPath: "/images/partner-mazi-clothing.webp",
    websiteUrl: null,
    year: null,
    description: null,
  },
  {
    id: "partner-mastercard-foundation",
    name: "Mastercard Foundation",
    kind: "partner",
    logoPath: "/images/partner-mastercard-foundation.webp",
    websiteUrl: null,
    year: null,
    description: null,
  },
  {
    id: "partner-unipod-university-of-rwanda",
    name: "UniPod (University of Rwanda)",
    kind: "partner",
    logoPath: "/images/partner-unipod-university-of-rwanda.webp",
    websiteUrl: null,
    year: null,
    description: null,
  },
  {
    id: "partner-simcubator",
    name: "SIMcubator",
    kind: "partner",
    logoPath: "/images/partner-simcubator.webp",
    websiteUrl: null,
    year: null,
    description: null,
  },
  {
    id: "partner-ministry-of-youth-and-arts-republic-of-rwanda",
    name: "Ministry of Youth and Arts (Republic of Rwanda)",
    kind: "partner",
    logoPath: "/images/partner-ministry-of-youth-and-arts-republic-of-rwanda.webp",
    websiteUrl: null,
    year: null,
    description: null,
  },
  {
    id: "partner-luxdev-luxembourg-development-agency",
    name: "LuxDev (Luxembourg Development Agency)",
    kind: "partner",
    logoPath: "/images/partner-luxdev-luxembourg-development-agency.webp",
    websiteUrl: null,
    year: null,
    description: null,
  },
  {
    id: "partner-hanga-pitchfest",
    name: "Hanga PitchFest",
    kind: "partner",
    logoPath: "/images/partner-hanga-pitchfest.webp",
    websiteUrl: null,
    year: null,
    description: null,
  },
  {
    id: "partner-rwanda-polytechnic",
    name: "Rwanda Polytechnic",
    kind: "partner",
    logoPath: "/images/partner-rwanda-polytechnic.webp",
    websiteUrl: null,
    year: null,
    description: null,
  },
];

/** Publish a testimonial only with the person's written consent. */
export const testimonials: Testimonial[] = [
  {
    id: "testimonial-jonathan-shauri-kalibatha",
    authorName: "Jonathan Shauri Kalibatha",
    authorTitle: "Founder & CEO",
    organization: "RE-BANATEX",
    photoPath: null,
    quote: "Design is a connecting tool between people, economics and the environment — and out of this communion, understanding and respect, new ideas and products with integrity can come about.",
  },
];

export const businessServices: BusinessService[] = [
  {
    id: "service-wholesale-orders",
    slug: "wholesale-orders",
    icon: "package",
    imagePath: null,
    inquiryType: "wholesale",
    title: "Wholesale orders",
    summary: "Regular supply of our products for retailers, concept stores and distributors.",
    description: null,
  },
  {
    id: "service-bulk-orders",
    slug: "bulk-orders",
    icon: "boxes",
    imagePath: null,
    inquiryType: "bulk_order",
    title: "Bulk orders",
    summary: "Large one-off orders for events, corporate gifting, hospitality and institutions.",
    description: null,
  },
  {
    id: "service-custom-product-development",
    slug: "custom-product-development",
    icon: "pencil-ruler",
    imagePath: null,
    inquiryType: "custom_product",
    title: "Custom product development",
    summary: "Work with our team to develop products to your design, size, finish and branding.",
    description: null,
  },
  {
    id: "service-fabric-supply",
    slug: "fabric-supply",
    icon: "layers",
    imagePath: null,
    inquiryType: "fabric_supply",
    title: "Fabric & fibre supply",
    summary: "Banana fibre and fabric for designers, fashion houses and textile manufacturers.",
    description: null,
  },
  {
    id: "service-partnerships",
    slug: "partnerships",
    icon: "handshake",
    imagePath: null,
    inquiryType: "partnership",
    title: "Business partnerships",
    summary: "Research, sourcing, distribution and impact partnerships with organisations that share our goals.",
    description: null,
  },
  {
    id: "service-custom-textile-requirements",
    slug: "custom-textile-requirements",
    icon: "settings-2",
    imagePath: null,
    inquiryType: "custom_product",
    title: "Custom textile requirements",
    summary: "Specific fibre properties, weaves or finishes? Tell us your technical requirements.",
    description: null,
  },
];

/** Questions and answers for the FAQ, Business and Visit pages (each has a category). */
export const faqs: Faq[] = [];

/** Company milestones for the About page. Add only verified facts. */
export const milestones: Milestone[] = [];

/** Impact figures for the Sustainability page. Add only figures RE-BANATEX has verified, with a source and date. */
export const impactMetrics: ImpactMetric[] = [];
