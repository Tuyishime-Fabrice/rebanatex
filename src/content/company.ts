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
    summary: "We buy discarded stems directly from local farmers, giving them extra income for material that would otherwise be burned.",
    description: `Our process begins by partnering with local farmers to collect discarded banana stems, an abundant by-product that is often burned or thrown away.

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
    title: "Extracting fibres",
    summary: "A custom extractor, engineered locally, separates strong fibres that are then dried in the sun, without chemicals.",
    description: `Collected stems come to our facility, where a custom fibre extractor separates strong, flexible fibres from the trunks.

The raw fibres are then hung in the sun to dry naturally, without chemicals.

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
    summary: "Skilled artisans weave the sun-dried fibres into durable fabric by hand.",
    description: `Once sun-dried, the fibres are ready for careful hand weaving by our skilled artisans.

Hand weaving creates durable fabric with minimal environmental impact and keeps local skills in use.

- **Handcrafted quality** Each fabric woven manually with precision.
- **Cultural craftsmanship** Honouring local artistry and practice.`,
    imageAlt: null,
  },
  {
    id: "step-4",
    stepNumber: 4,
    icon: "shopping-bag",
    imagePath: "/images/finished-laptop-bag.webp",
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
    description: "Biodegradable by design, from fibre to finished product.",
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
    photoPath: null, // A portrait is needed (the previous photo was not a portrait); see CONTENT_NEEDED.md.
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

/**
 * Publish a testimonial only with the person's written consent. The home page
 * quote section stays hidden while this is empty. (The earlier quote,
 * "Design is a connecting tool between people…", is by Dr Carmen Hijosa of
 * Ananas Anam, not our founder, and was removed.)
 */
export const testimonials: Testimonial[] = [];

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

/**
 * Questions and answers for the FAQ page; "business" ones also appear on the
 * Business page and "visits" ones on the Visit page. Answers use only facts
 * stated elsewhere on the site.
 */
export const faqs: Faq[] = [
  {
    id: "faq-fabric",
    category: "products",
    question: "What is your fabric made from?",
    answer: "It is woven from fibre taken from banana stems. We buy the stems from local farmers in Rwanda after the harvest, when they would otherwise be burned or thrown away.",
  },
  {
    id: "faq-fabric-making",
    category: "products",
    question: "How is the fibre turned into fabric?",
    answer: "A fibre extractor designed by local engineers separates the fibre from the stems. The fibre is dried in the sun and then woven by hand by our artisans. See [our process](/process) for each step.",
  },
  {
    id: "faq-fabric-uses",
    category: "products",
    question: "What can the fabric be used for?",
    answer: "Fashion, home decor, upholstery and packaging. We also use it for our own bags and shoes. The fabric is sold in pieces of 1 m × 50 cm; for larger quantities, [ask us](/business?type=fabric_supply#inquiry).",
  },
  {
    id: "faq-how-to-order",
    category: "orders",
    question: "How do I order?",
    answer: "Add products to your bag and choose Check out to send an order request. Nothing is paid online: our team contacts you to confirm the price, availability and delivery. You can also call or email us using the details on the [contact page](/contact).",
  },
  {
    id: "faq-price-on-request",
    category: "orders",
    question: "What does “Price on request” mean?",
    answer: "We have not published a fixed price for that product yet. Use the Ask for a price button on the product page and we will reply with a price.",
  },
  {
    id: "faq-delivery",
    category: "orders",
    question: "Do you deliver?",
    answer: "Delivery is free in Kigali, Monday to Friday. For delivery outside Kigali, [contact us](/contact) before you order.",
  },
  {
    id: "faq-custom",
    category: "business",
    question: "Do you take custom orders?",
    answer: "Yes. We develop products and packaging for businesses to your design, size, finish and branding, for example corporate gift bags. [Tell us about your project](/business?type=custom_product#inquiry).",
  },
  {
    id: "faq-visit",
    category: "visits",
    question: "Can I visit the workshop?",
    answer: "Schools, partners, buyers and other visitors can request a guided visit with the [visit form](/visit). Each request is reviewed and confirmed by our team.",
  },
];

/** Company milestones for the About page. Add only verified facts. */
export const milestones: Milestone[] = [];

/** Impact figures for the Sustainability page. Add only figures RE-BANATEX has verified, with a source and date. */
export const impactMetrics: ImpactMetric[] = [];
