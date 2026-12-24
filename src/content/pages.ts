/**
 * Page text, sections and photographs, by page key.
 *
 * Website content lives in code: edit this file and redeploy to change it.
 * Images are in public/images. Products, orders, inquiries, news, gallery and
 * careers stay in Supabase and are managed from the dashboard (/admin).
 */
import type { PageContent } from "@/lib/content/types";

export const pages: Record<string, PageContent> = {
  about: {
    key: "about",
    title: "A banana trunk is not waste until you waste it.",
    eyebrow: null,
    subtitle: "We are a Rwandan green company turning banana stem waste into sustainable textiles and creating economic opportunities for the communities who grow them.",
    body: null,
    metaTitle: "About us",
    metaDescription: "Learn about RE-BANATEX: our story, mission, values and the people behind banana fibre textiles made in Rwanda.",
    heroImagePath: "/images/about-hero.webp",
    ogImagePath: null,
    sections: [
      {
        id: "about-story",
        key: "story",
        layout: "text",
        imagePath: null,
        ctaHref: null,
        eyebrow: "Our story",
        heading: "The inspiration behind RE-BANATEX.",
        body: `RE-BANATEX was born from a simple observation: Rwanda's abundant banana plantations produced not only delicious fruit but also tons of agricultural waste in the form of banana stems and leaves.

Our founder noticed how these materials were often discarded or burned, creating environmental issues while wasting a potentially valuable resource.

Inspired by traditional craftsmanship and modern sustainability principles, we began experimenting with processing techniques to transform these byproducts into durable, beautiful fabrics.

Today, RE-BANATEX is a pioneer in eco-friendly textile production in Rwanda, creating economic opportunities for local communities while promoting sustainable practices in agriculture and manufacturing.`,
        ctaLabel: null,
        imageAlt: null,
      },
      {
        id: "about-approach",
        key: "approach",
        layout: "feature",
        imagePath: "/images/about-approach.webp",
        ctaHref: "/process",
        eyebrow: "Our approach",
        heading: "Waste is our raw material.",
        body: null,
        ctaLabel: "Our process",
        imageAlt: null,
      },
      {
        id: "about-founder",
        key: "founder",
        layout: "image-text",
        imagePath: "/images/about-founder.webp",
        ctaHref: null,
        eyebrow: "Our founder story",
        heading: "Jonathan Shauri Kalibatha",
        body: null, // Jonathan's story goes here (Markdown). Hidden while empty; questions to ask him are in CONTENT_NEEDED.md.
        ctaLabel: null,
        imageAlt: "Jonathan Shauri Kalibatha, founder of RE-BANATEX",
      },
      {
        id: "about-mission",
        key: "mission",
        layout: "text",
        imagePath: null,
        ctaHref: null,
        eyebrow: null,
        heading: "Mission",
        body: "To transform agricultural waste into high-quality, sustainable textiles while empowering local communities, preserving traditional craftsmanship and promoting environmental stewardship in Rwanda and beyond.",
        ctaLabel: null,
        imageAlt: null,
      },
      {
        id: "about-vision",
        key: "vision",
        layout: "text",
        imagePath: null,
        ctaHref: null,
        eyebrow: null,
        heading: "Vision",
        body: "To become the leading sustainable textile company in Africa, recognised globally for our innovative approach to the circular economy, exceptional product quality and positive impact.",
        ctaLabel: null,
        imageAlt: null,
      },
      {
        id: "about-values",
        key: "values",
        layout: "text",
        imagePath: null,
        ctaHref: null,
        eyebrow: null,
        heading: "Values",
        body: "Zero waste production, community empowerment, eco-friendly materials and respect for local craft.",
        ctaLabel: null,
        imageAlt: null,
      },
    ],
  },
  business: {
    key: "business",
    title: "Business solutions",
    eyebrow: "For brands, designers and manufacturers",
    subtitle: "Wholesale and bulk orders, custom product development and fabric supply for organisations looking for sustainable materials.",
    body: null,
    metaTitle: null,
    metaDescription: "Wholesale, bulk orders, custom product development and banana fibre fabric supply from RE-BANATEX.",
    heroImagePath: null,
    ogImagePath: null,
    sections: [],
  },
  careers: {
    key: "careers",
    title: "Careers",
    eyebrow: "Work with us",
    subtitle: "Join a team building a sustainable textile industry in Rwanda.",
    body: null,
    metaTitle: null,
    metaDescription: "Work at RE-BANATEX in Rwanda. See current openings and apply online.",
    heroImagePath: null,
    ogImagePath: null,
    sections: [],
  },
  contact: {
    key: "contact",
    title: "Contact us",
    eyebrow: "Get in touch",
    subtitle: "Questions about a product, a custom order or a visit to our workshop? Call us, email us or send a message with the form below.",
    body: null,
    metaTitle: null,
    metaDescription: "Contact RE-BANATEX in Kigali by email or phone, or send us a message online.",
    heroImagePath: null,
    ogImagePath: null,
    sections: [],
  },
  faq: {
    key: "faq",
    title: "Frequently asked questions",
    eyebrow: "Help",
    subtitle: "Answers to common questions about our products, orders, visits and partnerships.",
    body: null,
    metaTitle: null,
    metaDescription: "Frequently asked questions about RE-BANATEX products, orders, visits and partnerships.",
    heroImagePath: null,
    ogImagePath: null,
    sections: [],
  },
  gallery: {
    key: "gallery",
    title: "Gallery",
    eyebrow: "In pictures",
    subtitle: "Raw materials, production, finished products, events and the communities we work with.",
    body: null,
    metaTitle: null,
    metaDescription: "Photographs of RE-BANATEX raw materials, manufacturing, products, events and community activities.",
    heroImagePath: null,
    ogImagePath: null,
    sections: [],
  },
  home: {
    key: "home",
    title: "Textiles grown from what the harvest leaves behind.",
    eyebrow: "Sustainable textile manufacturing",
    subtitle: "RE-BANATEX is building Rwanda's sustainable textile material industry by transforming agricultural waste into innovative, locally manufactured fabrics for the fashion and lifestyle industries.",
    body: null,
    metaTitle: null,
    metaDescription: "RE-BANATEX produces sustainable textiles and products from banana fibre in Rwanda. Explore our products, process and business solutions.",
    heroImagePath: "/images/home-hero.webp",
    ogImagePath: null,
    sections: [
      {
        id: "home-intro",
        key: "intro",
        layout: "text-image",
        imagePath: "/images/home-intro.webp",
        ctaHref: "/about",
        eyebrow: "About us",
        heading: "Building Rwanda's sustainable textile industry",
        body: `RE-BANATEX is a Rwandan textile innovation company transforming locally available agricultural waste, particularly banana stems, into innovative, durable and sustainable textile materials. By connecting local farmers, material innovation and the fashion industry, we turn what is left behind after harvest into valuable textile resources, creating opportunities for local production and more sustainable alternatives to conventional imported fabrics.

> We are transforming agricultural waste into the future of locally made textiles.`,
        ctaLabel: "Our story",
        imageAlt: null,
      },
      {
        id: "home-fabric",
        key: "fabric",
        layout: "text-image",
        imagePath: "/images/home-fabric.webp",
        ctaHref: "/materials",
        eyebrow: null,
        heading: "Banana fabric, strong, natural and fully biodegradable.",
        body: "Woven from fibres we extract from discarded banana trunks. Ideal for fashion, home decor, upholstery and sustainable packaging.",
        ctaLabel: "Order fabric",
        imageAlt: null,
      },
      {
        id: "home-impact-story",
        key: "impact-story",
        layout: "image-text",
        imagePath: "/images/home-impact-story.webp",
        ctaHref: null,
        eyebrow: null,
        heading: "The environmental impact",
        body: `What if the waste left behind after harvest could become something valuable?

Every year, banana harvests leave behind stems that are often discarded. At RE-BANATEX, we see this not as waste, but as an opportunity to create new materials, support local farmers, and rethink how textiles are made.

By transforming banana stems into natural fibres, we give agricultural leftovers a new purpose while contributing to a more responsible and locally driven textile industry.

> The raw material behind our products is a by-product of the banana harvest. We turn what is left behind into something worth creating.`,
        ctaLabel: null,
        imageAlt: null,
      },
      {
        id: "home-cta",
        key: "cta",
        layout: "cta",
        imagePath: "/images/home-cta.webp",
        ctaHref: "/business?type=custom_product#inquiry",
        eyebrow: null,
        heading: "Custom banana fibre products for your brand.",
        body: "From corporate gift bags and branded packaging to fabric for your next collection, we develop products to your requirements.",
        ctaLabel: "Start a custom order",
        imageAlt: null,
      },
    ],
  },
  materials: {
    key: "materials",
    title: "The materials",
    eyebrow: "Banana fabric",
    subtitle: "Hand-woven fabric made in Rwanda from the fibre of banana stems, for fashion, home decor, upholstery and packaging.",
    body: null,
    metaTitle: "Banana fibre fabric",
    metaDescription: "Banana fibre fabric by RE-BANATEX: strong, natural and fully biodegradable, hand-woven in Rwanda.",
    heroImagePath: "/images/materials-hero.webp",
    ogImagePath: null,
    sections: [],
  },
  news: {
    key: "news",
    title: "News & updates",
    eyebrow: "Latest",
    subtitle: "Company news, product launches and stories from RE-BANATEX.",
    body: null,
    metaTitle: null,
    metaDescription: "News and updates from RE-BANATEX.",
    heroImagePath: null,
    ogImagePath: null,
    sections: [],
  },
  privacy: {
    key: "privacy",
    title: "Privacy policy",
    eyebrow: "Legal",
    subtitle: null,
    body: `
## What we collect
When you submit a form on this website we store the information you provide: your name, contact details, organisation, the content of your message and, for job applications, the documents you upload. We also store the language you used, the page you submitted from, a one-way hash of your IP address and your browser's user-agent, which help us prevent spam and abuse.

## Why we collect it
We use this information only to respond to your inquiry, prepare quotations, arrange visits and assess job applications.

## Who can access it
Submissions are stored in a secured database. Only authorised RE-BANATEX staff can access them, and job application documents are visible only to staff responsible for recruitment.

## How long we keep it
We keep submissions for as long as needed to handle your request and meet our legal obligations, after which they are deleted.

## Your rights
You can ask us to access, correct or delete your personal information by contacting us using the details on our contact page.
`,
    metaTitle: null,
    metaDescription: "How RE-BANATEX collects, uses and protects personal information submitted through this website.",
    heroImagePath: null,
    ogImagePath: null,
    sections: [],
  },
  process: {
    key: "process",
    title: "From discarded stems to textile products.",
    eyebrow: "Our process",
    subtitle: "We transform banana stems that would otherwise go to waste into durable, beautiful textiles through a four-phase process built with farmers, local engineers and artisans.",
    body: null,
    metaTitle: "Our process",
    metaDescription: "How RE-BANATEX turns banana stems into fibre, fabric and finished textile products, step by step.",
    heroImagePath: "/images/process-hero.webp",
    ogImagePath: null,
    sections: [
      {
        id: "process-benefit-1",
        key: "benefit-1",
        layout: "text",
        imagePath: null,
        ctaHref: null,
        eyebrow: null,
        heading: "Supporting farmers",
        body: "We buy discarded stems directly from local farmers, providing extra income for material that would otherwise be wasted.",
        ctaLabel: null,
        imageAlt: null,
      },
      {
        id: "process-benefit-2",
        key: "benefit-2",
        layout: "text",
        imagePath: null,
        ctaHref: null,
        eyebrow: null,
        heading: "Reducing waste & emissions",
        body: "We divert stems from burning or dumping, reducing pollution while creating sustainable value.",
        ctaLabel: null,
        imageAlt: null,
      },
      {
        id: "process-benefit-3",
        key: "benefit-3",
        layout: "text",
        imagePath: null,
        ctaHref: null,
        eyebrow: null,
        heading: "Locally engineered",
        body: "Our extractor was designed by local mechanical engineers to maximise fibre yield and quality.",
        ctaLabel: null,
        imageAlt: null,
      },
      {
        id: "process-benefit-4",
        key: "benefit-4",
        layout: "text",
        imagePath: null,
        ctaHref: null,
        eyebrow: null,
        heading: "Natural sun drying",
        body: "Fibres are dried in the sun, without chemicals or energy-intensive processes.",
        ctaLabel: null,
        imageAlt: null,
      },
      {
        id: "process-benefit-5",
        key: "benefit-5",
        layout: "text",
        imagePath: null,
        ctaHref: null,
        eyebrow: null,
        heading: "Handcrafted quality",
        body: "Each fabric is woven manually with precision and care, so every textile is unique.",
        ctaLabel: null,
        imageAlt: null,
      },
      {
        id: "process-benefit-6",
        key: "benefit-6",
        layout: "text",
        imagePath: null,
        ctaHref: null,
        eyebrow: null,
        heading: "Cultural craftsmanship",
        body: "The process honours local artistry and sustainable practice while supporting communities.",
        ctaLabel: null,
        imageAlt: null,
      },
      {
        id: "process-result",
        key: "result",
        layout: "cta",
        imagePath: "/images/home-impact-story.webp",
        ctaHref: "/products",
        eyebrow: "The result",
        heading: "Everyday products from banana stems.",
        body: "Bags, shoes and fabric made in Rwanda from the stems left behind after the banana harvest.",
        ctaLabel: "Shop the collection",
        imageAlt: null,
      },
    ],
  },
  products: {
    key: "products",
    title: "The collection",
    eyebrow: null,
    subtitle: "Bags, shoes and fabric made in Rwanda from banana stem fibre. Add pieces to your bag and send an order request, or ask us for a price.",
    body: null,
    metaTitle: "Shop bags, shoes and fabric",
    metaDescription: "Shop bags, shoes and fabric made from banana fibre in Rwanda. Add pieces to your bag and send an order request, or ask us for a price.",
    heroImagePath: null,
    ogImagePath: null,
    sections: [
      {
        id: "products-custom",
        key: "custom",
        layout: "image-text",
        imagePath: "/images/home-cta.webp",
        ctaHref: "/business?type=custom_product#inquiry",
        eyebrow: "Custom orders",
        heading: "Need something custom made for your brand?",
        body: "Tailored banana fibre products for businesses, from packaging to textiles. Work with our team on bespoke development that supports your sustainability goals.",
        ctaLabel: "Discuss a custom order",
        imageAlt: null,
      },
    ],
  },
  quote: {
    key: "quote",
    title: "Your cart",
    eyebrow: null,
    subtitle: "Review your pieces and check out. We send your order to our team, who confirm price, availability and delivery with you. No payment is taken online.",
    body: null,
    metaTitle: null,
    metaDescription: "Your RE-BANATEX cart.",
    heroImagePath: null,
    ogImagePath: null,
    sections: [],
  },
  sustainability: {
    key: "sustainability",
    title: "Sustainability & impact",
    eyebrow: "Why it matters",
    subtitle: "Turning agricultural by-products into textiles supports a circular economy, local employment and more responsible manufacturing.",
    body: null,
    metaTitle: null,
    metaDescription: "How RE-BANATEX contributes to waste reduction, a circular economy and community employment in Rwanda.",
    heroImagePath: null,
    ogImagePath: null,
    sections: [],
  },
  visit: {
    key: "visit",
    title: "Visit our workshop",
    eyebrow: "Factory visits",
    subtitle: "Schools, partners, buyers and visitors can request a guided visit. Requests are reviewed and confirmed by our team.",
    body: null,
    metaTitle: null,
    metaDescription: "Request a guided visit to the RE-BANATEX production facility.",
    heroImagePath: null,
    ogImagePath: null,
    sections: [],
  },

  // ---------------------------------------------------------------------------
  // DRAFTS: not published or linked until RE-BANATEX approves them. Set
  // `published: true` (and fill every "To be confirmed" item) to publish; the
  // footer and sitemap then pick them up automatically.
  // ---------------------------------------------------------------------------
  terms: {
    key: "terms",
    published: false,
    title: "Terms of sale",
    eyebrow: null,
    subtitle: "Draft for review by RE-BANATEX. Not published.",
    body: `## Who we are
RE-BANATEX, Kigali, Rwanda. Email info@rebanatex.rw, phone +250 795 451 751.

## How ordering works
- You add products to your bag and choose Check out to send an order request.
- No payment is taken on this website. Our team contacts you to confirm the price, availability and delivery before anything is final.
- Prices are shown in Rwandan francs (RWF). Where a product shows "Price on request", we reply with a price.

## Delivery
Delivery is free in Kigali, from Monday to Friday. See the delivery page for details.

## Payment
**To be confirmed:** accepted payment methods and when payment is due.

## Returns and exchanges
See the returns page. **To be confirmed:** the returns policy.

## Custom orders
**To be confirmed:** deposits, approval of samples or designs, and cancellation terms for custom orders.

## Governing law
**To be confirmed:** applicable law and how disputes are handled.`,
    metaTitle: null,
    metaDescription: null,
    heroImagePath: null,
    ogImagePath: null,
    sections: [],
  },
  returns: {
    key: "returns",
    published: false,
    title: "Returns and exchanges",
    eyebrow: null,
    subtitle: "Draft for review by RE-BANATEX. Not published.",
    body: `## Our policy
**To be confirmed:** whether returns or exchanges are accepted, within how many days, in what condition, and who pays for return delivery.

## Faulty or damaged items
**To be confirmed:** what happens if a product arrives faulty or damaged.

## Custom orders
**To be confirmed:** whether custom and made-to-measure products can be returned.

## How to contact us
Email info@rebanatex.rw or call +250 795 451 751 with your order reference.`,
    metaTitle: null,
    metaDescription: null,
    heroImagePath: null,
    ogImagePath: null,
    sections: [],
  },
  delivery: {
    key: "delivery",
    published: false,
    title: "Delivery",
    eyebrow: null,
    subtitle: "Draft for review by RE-BANATEX. Not published.",
    body: `## Kigali
Delivery is free in Kigali, from Monday to Friday.

## How delivery is arranged
After you send an order request, our team contacts you to confirm the price, availability and a delivery date.

## Outside Kigali
**To be confirmed:** whether you deliver outside Kigali and outside Rwanda, to which areas, at what cost and how long it takes.

## Delivery times
**To be confirmed:** usual time from order confirmation to delivery, for products in stock and for products made to order.`,
    metaTitle: null,
    metaDescription: null,
    heroImagePath: null,
    ogImagePath: null,
    sections: [],
  },
};
