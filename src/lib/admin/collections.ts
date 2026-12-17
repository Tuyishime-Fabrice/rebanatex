import type { Capability } from "@/lib/auth/permissions";
import { TAGS, type ContentTag } from "@/lib/content/tags";

/**
 * Declarative description of every CMS-managed collection. The dashboard's
 * list, edit form and Server Actions are all generated from this config, so
 * validation rules live in one place. Database constraints and RLS remain the
 * final authority.
 */

export type FieldType =
  | "text"
  | "slug"
  | "textarea"
  | "markdown"
  | "url"
  | "href"
  | "integer"
  | "number"
  | "checkbox"
  | "select"
  | "relation"
  | "date"
  | "datetime"
  | "image"
  | "icon"
  /** One entry per line, stored as a text[] column. */
  | "list";

export type RelationKey = "categories" | "pages" | "navigation";

export interface FieldConfig {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  max?: number;
  min?: number;
  hint?: string;
  options?: readonly { value: string; label: string }[];
  relation?: RelationKey;
  /** Storage bucket for image fields. */
  bucket?: "product-images" | "gallery" | "team" | "media";
  /** Editable only by roles with this capability (enforced again in the database). */
  capability?: Capability;
  readOnlyOnEdit?: boolean;
  default?: string | number | boolean;
  /** Half-width layout in the form grid. */
  half?: boolean;
  /** For list fields: maximum number of entries. */
  maxItems?: number;
}

export interface ListColumn {
  label: string;
  field: string;
  source?: "base" | "tr";
  kind?: "text" | "badge" | "bool" | "image" | "date" | "datetime";
}

export interface CollectionConfig {
  key: string;
  label: string;
  singular: string;
  description: string;
  table: string;
  translationTable?: string;
  translationFk?: string;
  capability: Capability;
  tags: ContentTag[];
  fields: FieldConfig[];
  translatedFields: FieldConfig[];
  title: { source: "base" | "tr"; field: string };
  listColumns: ListColumn[];
  orderBy: { column: string; ascending: boolean }[];
  canCreate?: boolean;
  canDelete?: boolean;
  /** Public URL pattern, e.g. "/products/{slug}". */
  publicPath?: string;
  /** Column holding the user id of the creator, set automatically on insert. */
  creatorColumn?: string;
  /** Select field used as the list's status filter. */
  statusField?: string;
  group: "catalogue" | "company" | "website" | "recruitment";
}

const opts = (...values: string[]) => values.map((value) => ({ value, label: value.replace(/[_-]+/g, " ").replace(/^./, (c) => c.toUpperCase()) }));

const PUBLICATION = opts("draft", "published", "archived");
const sortOrder: FieldConfig = { name: "sort_order", label: "Sort order", type: "integer", hint: "Lower numbers appear first.", default: 0, half: true };
const published: FieldConfig = { name: "is_published", label: "Published on the website", type: "checkbox", default: false };
const metaFields: FieldConfig[] = [
  { name: "meta_title", label: "SEO title", type: "text", max: 70, hint: "Optional. Up to 70 characters." },
  { name: "meta_description", label: "SEO description", type: "textarea", max: 170, hint: "Optional. Up to 170 characters." },
];

export const COLLECTIONS: CollectionConfig[] = [
  {
    key: "products",
    group: "catalogue",
    label: "Products",
    singular: "product",
    description: "The product catalogue. Only published products appear on the website; prices are optional (\"price on request\").",
    table: "products",
    translationTable: "product_translations",
    translationFk: "product_id",
    capability: "content",
    tags: [TAGS.products],
    title: { source: "tr", field: "name" },
    publicPath: "/products/{slug}",
    creatorColumn: "created_by",
    statusField: "status",
    canCreate: true,
    canDelete: true,
    orderBy: [{ column: "sort_order", ascending: true }, { column: "created_at", ascending: false }],
    listColumns: [
      { label: "Category", field: "category_id", kind: "text" },
      { label: "SKU", field: "sku" },
      { label: "Status", field: "status", kind: "badge" },
      { label: "Availability", field: "availability", kind: "badge" },
      { label: "Featured", field: "is_featured", kind: "bool" },
    ],
    fields: [
      { name: "slug", label: "URL slug", type: "slug", required: true, max: 120, hint: "Lowercase words separated by hyphens, e.g. woven-table-runner.", half: true },
      { name: "sku", label: "SKU / reference", type: "text", max: 40, hint: "Optional. Letters, numbers and hyphens.", half: true },
      { name: "category_id", label: "Category", type: "relation", relation: "categories", half: true },
      { name: "status", label: "Status", type: "select", options: PUBLICATION, required: true, default: "draft", half: true },
      { name: "price_type", label: "Pricing", type: "select", options: [{ value: "on_request", label: "Price on request" }, { value: "from", label: "From (starting price)" }, { value: "fixed", label: "Fixed price" }], required: true, default: "on_request", half: true },
      { name: "price", label: "Price", type: "number", min: 0, hint: "Required unless the price is on request.", half: true },
      { name: "currency", label: "Currency", type: "text", max: 3, min: 3, default: "RWF", hint: "ISO code, e.g. RWF, USD.", half: true },
      { name: "unit", label: "Unit", type: "text", max: 30, hint: "e.g. piece, metre, kg.", half: true },
      { name: "min_order_quantity", label: "Minimum order quantity", type: "integer", min: 1, half: true },
      { name: "lead_time_days", label: "Lead time (days)", type: "integer", min: 0, half: true },
      { name: "availability", label: "Availability", type: "select", options: opts("in_stock", "made_to_order", "limited", "out_of_stock"), required: true, default: "made_to_order", half: true },
      sortOrder,
      { name: "is_featured", label: "Feature on the homepage", type: "checkbox", default: false },
    ],
    translatedFields: [
      { name: "name", label: "Name", type: "text", required: true, max: 160 },
      { name: "short_description", label: "Short description", type: "textarea", max: 300, hint: "Shown on product cards." },
      { name: "description", label: "Full description", type: "markdown" },
      { name: "material", label: "Material", type: "text", max: 200 },
      { name: "care_instructions", label: "Care instructions", type: "markdown" },
      { name: "highlights", label: "Highlights", type: "list", max: 80, maxItems: 8, hint: "Short selling points shown as chips on the product page, one per line (e.g. Reinforced stitching)." },
      { name: "tags", label: "Tags", type: "list", max: 40, maxItems: 6, hint: "Short labels shown on product cards and used by search, one per line (e.g. Corporate)." },
      ...metaFields,
    ],
  },
  {
    key: "categories",
    group: "catalogue",
    label: "Categories",
    singular: "category",
    description: "Product categories used for navigation and filtering.",
    table: "product_categories",
    translationTable: "product_category_translations",
    translationFk: "category_id",
    capability: "content",
    tags: [TAGS.categories, TAGS.products],
    title: { source: "tr", field: "name" },
    publicPath: "/products?category={slug}",
    canCreate: true,
    canDelete: true,
    orderBy: [{ column: "sort_order", ascending: true }],
    listColumns: [
      { label: "Image", field: "image_path", kind: "image" },
      { label: "Slug", field: "slug" },
      { label: "Published", field: "is_published", kind: "bool" },
    ],
    fields: [
      { name: "slug", label: "URL slug", type: "slug", required: true, max: 80, half: true },
      { name: "parent_id", label: "Parent category", type: "relation", relation: "categories", half: true },
      { name: "image_path", label: "Image", type: "image", bucket: "product-images" },
      sortOrder,
      published,
    ],
    translatedFields: [
      { name: "name", label: "Name", type: "text", required: true, max: 100 },
      { name: "description", label: "Description", type: "textarea", max: 600 },
      ...metaFields,
    ],
  },
  {
    key: "team",
    group: "company",
    label: "Team members",
    singular: "team member",
    description: "People shown on the About page. Publish only with each person's consent.",
    table: "team_members",
    translationTable: "team_member_translations",
    translationFk: "team_member_id",
    capability: "content",
    tags: [TAGS.team],
    title: { source: "base", field: "full_name" },
    canCreate: true,
    canDelete: true,
    orderBy: [{ column: "sort_order", ascending: true }],
    listColumns: [
      { label: "Photo", field: "photo_path", kind: "image" },
      { label: "Role", field: "role_title", source: "tr" },
      { label: "Published", field: "is_published", kind: "bool" },
    ],
    fields: [
      { name: "full_name", label: "Full name", type: "text", required: true, max: 120, half: true },
      { name: "linkedin_url", label: "LinkedIn URL", type: "url", half: true },
      { name: "photo_path", label: "Photo", type: "image", bucket: "team" },
      sortOrder,
      published,
    ],
    translatedFields: [
      { name: "role_title", label: "Role / title", type: "text", required: true, max: 120 },
      { name: "bio", label: "Short biography", type: "markdown" },
    ],
  },
  {
    key: "values",
    group: "company",
    label: "Company values",
    singular: "value",
    description: "Values listed on the About page.",
    table: "company_values",
    translationTable: "company_value_translations",
    translationFk: "value_id",
    capability: "content",
    tags: [TAGS.values],
    title: { source: "tr", field: "title" },
    canCreate: true,
    canDelete: true,
    orderBy: [{ column: "sort_order", ascending: true }],
    listColumns: [{ label: "Published", field: "is_published", kind: "bool" }],
    fields: [{ name: "icon", label: "Icon", type: "icon", default: "leaf", half: true }, sortOrder, published],
    translatedFields: [
      { name: "title", label: "Title", type: "text", required: true, max: 120 },
      { name: "description", label: "Description", type: "textarea", max: 600 },
    ],
  },
  {
    key: "milestones",
    group: "company",
    label: "Milestones",
    singular: "milestone",
    description: "Company history for the About page. A milestone can only be published after an administrator verifies it.",
    table: "milestones",
    translationTable: "milestone_translations",
    translationFk: "milestone_id",
    capability: "content",
    tags: [TAGS.milestones],
    title: { source: "tr", field: "title" },
    canCreate: true,
    canDelete: true,
    orderBy: [{ column: "year", ascending: true }, { column: "sort_order", ascending: true }],
    listColumns: [
      { label: "Year", field: "year" },
      { label: "Verified", field: "is_verified", kind: "bool" },
      { label: "Published", field: "is_published", kind: "bool" },
    ],
    fields: [
      { name: "year", label: "Year", type: "integer", required: true, min: 1990, max: 2100, half: true },
      { name: "month", label: "Month (1–12)", type: "integer", min: 1, max: 12, half: true },
      { name: "image_path", label: "Image", type: "image", bucket: "media" },
      { name: "is_verified", label: "Verified by RE-BANATEX", type: "checkbox", capability: "verification", default: false, hint: "Administrators only. Required before publishing." },
      sortOrder,
      published,
    ],
    translatedFields: [
      { name: "title", label: "Title", type: "text", required: true, max: 160 },
      { name: "description", label: "Description", type: "textarea", max: 800 },
    ],
  },
  {
    key: "process",
    group: "company",
    label: "Manufacturing process",
    singular: "process step",
    description: "Steps shown on the Process page and the homepage, in step-number order.",
    table: "process_steps",
    translationTable: "process_step_translations",
    translationFk: "step_id",
    capability: "content",
    tags: [TAGS.process],
    title: { source: "tr", field: "title" },
    canCreate: true,
    canDelete: true,
    orderBy: [{ column: "step_number", ascending: true }],
    listColumns: [
      { label: "Step", field: "step_number" },
      { label: "Image", field: "image_path", kind: "image" },
      { label: "Published", field: "is_published", kind: "bool" },
    ],
    fields: [
      { name: "step_number", label: "Step number", type: "integer", required: true, min: 1, max: 50, half: true },
      { name: "icon", label: "Icon", type: "icon", default: "circle", half: true },
      { name: "image_path", label: "Image", type: "image", bucket: "media" },
      published,
    ],
    translatedFields: [
      { name: "title", label: "Title", type: "text", required: true, max: 120 },
      { name: "summary", label: "Summary", type: "textarea", max: 300 },
      { name: "description", label: "Detailed description", type: "markdown" },
      { name: "image_alt", label: "Image description (alt text)", type: "text", max: 200 },
    ],
  },
  {
    key: "impact",
    group: "company",
    label: "Impact figures",
    singular: "impact figure",
    description: "Sustainability and impact statistics. Only figures verified by an administrator can be published; changing a verified value requires re-verification.",
    table: "impact_metrics",
    translationTable: "impact_metric_translations",
    translationFk: "metric_id",
    capability: "content",
    tags: [TAGS.impact],
    title: { source: "tr", field: "label" },
    canCreate: true,
    canDelete: true,
    orderBy: [{ column: "sort_order", ascending: true }],
    listColumns: [
      { label: "Value", field: "value" },
      { label: "Unit", field: "unit" },
      { label: "Verified", field: "is_verified", kind: "bool" },
      { label: "Published", field: "is_published", kind: "bool" },
    ],
    fields: [
      { name: "value", label: "Value", type: "number", required: true, half: true },
      { name: "unit", label: "Unit", type: "text", max: 20, hint: "e.g. %, tonnes, people.", half: true },
      { name: "source", label: "Source / evidence", type: "text", max: 300, hint: "Where the figure comes from (report, audit, internal records)." },
      { name: "as_of_date", label: "As of date", type: "date", half: true },
      { name: "icon", label: "Icon", type: "icon", default: "leaf", half: true },
      { name: "is_verified", label: "Verified and approved by RE-BANATEX", type: "checkbox", capability: "verification", default: false, hint: "Administrators only. Required before publishing." },
      sortOrder,
      published,
    ],
    translatedFields: [
      { name: "label", label: "Label", type: "text", required: true, max: 120 },
      { name: "description", label: "Description", type: "textarea", max: 400 },
    ],
  },
  {
    key: "services",
    group: "company",
    label: "Business services",
    singular: "service",
    description: "Business solutions listed on the Business page and homepage.",
    table: "business_services",
    translationTable: "business_service_translations",
    translationFk: "service_id",
    capability: "content",
    tags: [TAGS.services],
    title: { source: "tr", field: "title" },
    canCreate: true,
    canDelete: true,
    orderBy: [{ column: "sort_order", ascending: true }],
    listColumns: [
      { label: "Inquiry type", field: "inquiry_type", kind: "badge" },
      { label: "Published", field: "is_published", kind: "bool" },
    ],
    fields: [
      { name: "slug", label: "Slug", type: "slug", required: true, max: 80, half: true },
      { name: "inquiry_type", label: "Inquiry form preset", type: "select", options: opts("wholesale", "bulk_order", "custom_product", "fabric_supply", "partnership", "general"), required: true, default: "general", half: true },
      { name: "icon", label: "Icon", type: "icon", default: "briefcase", half: true },
      sortOrder,
      { name: "image_path", label: "Image", type: "image", bucket: "media" },
      published,
    ],
    translatedFields: [
      { name: "title", label: "Title", type: "text", required: true, max: 120 },
      { name: "summary", label: "Summary", type: "textarea", max: 300 },
      { name: "description", label: "Description", type: "markdown" },
    ],
  },
  {
    key: "faqs",
    group: "website",
    label: "FAQs",
    singular: "FAQ",
    description: "Questions and answers for the FAQ, Business and Visit pages.",
    table: "faqs",
    translationTable: "faq_translations",
    translationFk: "faq_id",
    capability: "content",
    tags: [TAGS.faqs],
    title: { source: "tr", field: "question" },
    canCreate: true,
    canDelete: true,
    statusField: "category",
    orderBy: [{ column: "category", ascending: true }, { column: "sort_order", ascending: true }],
    listColumns: [
      { label: "Category", field: "category", kind: "badge" },
      { label: "Published", field: "is_published", kind: "bool" },
    ],
    fields: [
      { name: "category", label: "Category", type: "select", options: opts("general", "products", "orders", "business", "visits", "careers", "sustainability"), required: true, default: "general", half: true },
      sortOrder,
      published,
    ],
    translatedFields: [
      { name: "question", label: "Question", type: "text", required: true, max: 300 },
      { name: "answer", label: "Answer", type: "markdown", required: true },
    ],
  },
  {
    key: "testimonials",
    group: "website",
    label: "Testimonials",
    singular: "testimonial",
    description: "Customer and partner quotes. Publish only with the person's written consent.",
    table: "testimonials",
    translationTable: "testimonial_translations",
    translationFk: "testimonial_id",
    capability: "content",
    tags: [TAGS.testimonials],
    title: { source: "base", field: "author_name" },
    canCreate: true,
    canDelete: true,
    orderBy: [{ column: "sort_order", ascending: true }],
    listColumns: [
      { label: "Organisation", field: "organization" },
      { label: "Consent", field: "consent_confirmed", kind: "bool" },
      { label: "Published", field: "is_published", kind: "bool" },
    ],
    fields: [
      { name: "author_name", label: "Name", type: "text", required: true, max: 120, half: true },
      { name: "author_title", label: "Title", type: "text", max: 120, half: true },
      { name: "organization", label: "Organisation", type: "text", max: 160 },
      { name: "photo_path", label: "Photo", type: "image", bucket: "team" },
      { name: "consent_confirmed", label: "Written consent to publish has been obtained", type: "checkbox", default: false, hint: "Required before publishing." },
      sortOrder,
      published,
    ],
    translatedFields: [{ name: "quote", label: "Quote", type: "textarea", required: true, max: 1200 }],
  },
  {
    key: "partners",
    group: "company",
    label: "Partners & certifications",
    singular: "partner or certification",
    description: "Partners, certifications, awards and memberships. Each must be verified by an administrator before it can be published.",
    table: "partners",
    translationTable: "partner_translations",
    translationFk: "partner_id",
    capability: "content",
    tags: [TAGS.partners],
    title: { source: "base", field: "name" },
    canCreate: true,
    canDelete: true,
    statusField: "kind",
    orderBy: [{ column: "kind", ascending: true }, { column: "sort_order", ascending: true }],
    listColumns: [
      { label: "Logo", field: "logo_path", kind: "image" },
      { label: "Kind", field: "kind", kind: "badge" },
      { label: "Verified", field: "is_verified", kind: "bool" },
      { label: "Published", field: "is_published", kind: "bool" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true, max: 160, half: true },
      { name: "kind", label: "Kind", type: "select", options: opts("partner", "certification", "award", "membership", "client"), required: true, default: "partner", half: true },
      { name: "website_url", label: "Website", type: "url", half: true },
      { name: "year", label: "Year", type: "integer", min: 1990, max: 2100, half: true },
      { name: "logo_path", label: "Logo", type: "image", bucket: "media" },
      { name: "is_verified", label: "Verified by RE-BANATEX", type: "checkbox", capability: "verification", default: false, hint: "Administrators only. Required before publishing." },
      sortOrder,
      published,
    ],
    translatedFields: [{ name: "description", label: "Description", type: "textarea", max: 600 }],
  },
  {
    key: "gallery",
    group: "website",
    label: "Gallery",
    singular: "gallery image",
    description: "Photos for the Gallery page and homepage. Every image needs a text description (alt text).",
    table: "gallery_items",
    translationTable: "gallery_item_translations",
    translationFk: "item_id",
    capability: "content",
    tags: [TAGS.gallery],
    title: { source: "tr", field: "alt_text" },
    canCreate: true,
    canDelete: true,
    statusField: "category",
    orderBy: [{ column: "sort_order", ascending: true }, { column: "created_at", ascending: false }],
    listColumns: [
      { label: "Image", field: "image_path", kind: "image" },
      { label: "Category", field: "category", kind: "badge" },
      { label: "Featured", field: "is_featured", kind: "bool" },
      { label: "Published", field: "is_published", kind: "bool" },
    ],
    fields: [
      { name: "image_path", label: "Image", type: "image", bucket: "gallery", required: true },
      { name: "category", label: "Category", type: "select", options: opts("production", "raw_materials", "manufacturing", "products", "events", "community"), required: true, default: "production", half: true },
      { name: "taken_on", label: "Date taken", type: "date", half: true },
      { name: "is_featured", label: "Show on the homepage", type: "checkbox", default: false },
      sortOrder,
      published,
    ],
    translatedFields: [
      { name: "alt_text", label: "Image description (alt text)", type: "text", required: true, max: 200, hint: "Describe what the photo shows for people who cannot see it." },
      { name: "caption", label: "Caption", type: "textarea", max: 400 },
    ],
  },
  {
    key: "posts",
    group: "website",
    label: "News",
    singular: "news post",
    description: "News and updates. The publication date is set automatically when a post is first published.",
    table: "posts",
    translationTable: "post_translations",
    translationFk: "post_id",
    capability: "content",
    tags: [TAGS.posts],
    title: { source: "tr", field: "title" },
    publicPath: "/news/{slug}",
    creatorColumn: "author_id",
    statusField: "status",
    canCreate: true,
    canDelete: true,
    orderBy: [{ column: "published_at", ascending: false }, { column: "created_at", ascending: false }],
    listColumns: [
      { label: "Status", field: "status", kind: "badge" },
      { label: "Published", field: "published_at", kind: "date" },
    ],
    fields: [
      { name: "slug", label: "URL slug", type: "slug", required: true, max: 120, half: true },
      { name: "status", label: "Status", type: "select", options: PUBLICATION, required: true, default: "draft", half: true },
      { name: "published_at", label: "Publication date", type: "datetime", hint: "Leave empty to use the moment it is published.", half: true },
      { name: "cover_image_path", label: "Cover image", type: "image", bucket: "media" },
    ],
    translatedFields: [
      { name: "title", label: "Title", type: "text", required: true, max: 200 },
      { name: "excerpt", label: "Excerpt", type: "textarea", max: 400 },
      { name: "body", label: "Article", type: "markdown", required: true },
      { name: "cover_image_alt", label: "Cover image description (alt text)", type: "text", max: 200 },
      ...metaFields,
    ],
  },
  {
    key: "pages",
    group: "website",
    label: "Pages",
    singular: "page",
    description: "Titles, introductions, hero images and SEO text for each website page. Page sections are edited under Page sections.",
    table: "pages",
    translationTable: "page_translations",
    translationFk: "page_id",
    capability: "content",
    tags: [TAGS.pages],
    title: { source: "tr", field: "title" },
    canCreate: false,
    canDelete: false,
    orderBy: [{ column: "key", ascending: true }],
    listColumns: [
      { label: "Key", field: "key" },
      { label: "Hero image", field: "hero_image_path", kind: "image" },
      { label: "Published", field: "is_published", kind: "bool" },
    ],
    fields: [
      { name: "key", label: "Page key", type: "slug", required: true, readOnlyOnEdit: true, max: 40 },
      { name: "hero_image_path", label: "Hero image", type: "image", bucket: "media" },
      { name: "og_image_path", label: "Social sharing image", type: "image", bucket: "media", hint: "Shown when the page is shared. Recommended 1200 × 630." },
      published,
    ],
    translatedFields: [
      { name: "title", label: "Title", type: "text", required: true, max: 200 },
      { name: "eyebrow", label: "Eyebrow (small label above the title)", type: "text", max: 80 },
      { name: "subtitle", label: "Introduction", type: "textarea", max: 600 },
      { name: "body", label: "Body", type: "markdown", hint: "Used by text pages such as the privacy policy." },
      ...metaFields,
    ],
  },
  {
    key: "sections",
    group: "website",
    label: "Page sections",
    singular: "page section",
    description: "Content blocks shown on pages (story, mission, calls to action, etc.).",
    table: "page_sections",
    translationTable: "page_section_translations",
    translationFk: "section_id",
    capability: "content",
    tags: [TAGS.pages],
    title: { source: "tr", field: "heading" },
    canCreate: true,
    canDelete: true,
    statusField: "page_id",
    orderBy: [{ column: "page_id", ascending: true }, { column: "sort_order", ascending: true }],
    listColumns: [
      { label: "Page", field: "page_id" },
      { label: "Key", field: "key" },
      { label: "Layout", field: "layout", kind: "badge" },
      { label: "Published", field: "is_published", kind: "bool" },
    ],
    fields: [
      { name: "page_id", label: "Page", type: "relation", relation: "pages", required: true, half: true },
      { name: "key", label: "Section key", type: "slug", required: true, max: 60, half: true },
      { name: "layout", label: "Layout", type: "select", options: opts("text-image", "image-text", "text", "quote", "cta", "feature"), required: true, default: "text", half: true },
      sortOrder,
      { name: "image_path", label: "Image", type: "image", bucket: "media" },
      { name: "cta_href", label: "Button link", type: "href", hint: "e.g. /business or https://…" },
      published,
    ],
    translatedFields: [
      { name: "eyebrow", label: "Eyebrow", type: "text", max: 80 },
      { name: "heading", label: "Heading", type: "text", max: 200 },
      { name: "body", label: "Body", type: "markdown" },
      { name: "cta_label", label: "Button label", type: "text", max: 60 },
      { name: "image_alt", label: "Image description (alt text)", type: "text", max: 200 },
    ],
  },
  {
    key: "navigation",
    group: "website",
    label: "Navigation",
    singular: "menu item",
    description: "Header, footer and legal menus.",
    table: "navigation_items",
    translationTable: "navigation_item_translations",
    translationFk: "item_id",
    capability: "content",
    tags: [TAGS.navigation],
    title: { source: "tr", field: "label" },
    canCreate: true,
    canDelete: true,
    statusField: "menu",
    orderBy: [{ column: "menu", ascending: true }, { column: "sort_order", ascending: true }],
    listColumns: [
      { label: "Menu", field: "menu", kind: "badge" },
      { label: "Link", field: "href" },
      { label: "Visible", field: "is_visible", kind: "bool" },
    ],
    fields: [
      { name: "menu", label: "Menu", type: "select", options: opts("header", "footer-company", "footer-products", "footer-support", "legal"), required: true, default: "header", half: true },
      { name: "href", label: "Link", type: "href", required: true, hint: "/about, https://…, mailto: or tel:", half: true },
      { name: "parent_id", label: "Parent item", type: "relation", relation: "navigation", half: true },
      sortOrder,
      { name: "is_visible", label: "Visible", type: "checkbox", default: true },
    ],
    translatedFields: [{ name: "label", label: "Label", type: "text", required: true, max: 60 }],
  },
  {
    key: "jobs",
    group: "recruitment",
    label: "Job openings",
    singular: "job opening",
    description: "Vacancies on the Careers page. Only open jobs whose deadline has not passed accept applications.",
    table: "job_openings",
    translationTable: "job_opening_translations",
    translationFk: "job_opening_id",
    capability: "recruitment",
    tags: [TAGS.jobs],
    title: { source: "tr", field: "title" },
    publicPath: "/careers/{slug}",
    creatorColumn: "created_by",
    statusField: "status",
    canCreate: true,
    canDelete: true,
    orderBy: [{ column: "created_at", ascending: false }],
    listColumns: [
      { label: "Status", field: "status", kind: "badge" },
      { label: "Type", field: "employment_type", kind: "badge" },
      { label: "Deadline", field: "application_deadline", kind: "date" },
    ],
    fields: [
      { name: "slug", label: "URL slug", type: "slug", required: true, max: 120, half: true },
      { name: "status", label: "Status", type: "select", options: opts("draft", "open", "closed"), required: true, default: "draft", half: true },
      { name: "department", label: "Department", type: "text", max: 80, half: true },
      { name: "location", label: "Location", type: "text", required: true, max: 120, default: "Rwanda", half: true },
      { name: "employment_type", label: "Employment type", type: "select", options: opts("full_time", "part_time", "contract", "internship", "apprenticeship", "temporary"), required: true, default: "full_time", half: true },
      { name: "positions_count", label: "Number of positions", type: "integer", min: 1, max: 500, default: 1, half: true },
      { name: "application_deadline", label: "Application deadline", type: "date", hint: "Leave empty for \"open until filled\".", half: true },
    ],
    translatedFields: [
      { name: "title", label: "Job title", type: "text", required: true, max: 160 },
      { name: "summary", label: "Summary", type: "textarea", max: 400 },
      { name: "description", label: "Description", type: "markdown", required: true },
      { name: "responsibilities", label: "Responsibilities", type: "markdown" },
      { name: "requirements", label: "Requirements", type: "markdown" },
      { name: "benefits", label: "What we offer", type: "markdown" },
    ],
  },
];

export function getCollection(key: string): CollectionConfig | undefined {
  return COLLECTIONS.find((collection) => collection.key === key);
}

export const CONTENT_GROUP_LABELS: Record<CollectionConfig["group"], string> = {
  catalogue: "Catalogue",
  company: "Company & impact",
  website: "Website",
  recruitment: "Recruitment",
};
