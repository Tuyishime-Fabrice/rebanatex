/**
 * Cache tags for public content. Public reads are cached ('use cache') and
 * tagged; dashboard mutations call updateTag() with the matching tag so
 * visitors see published changes immediately.
 */
export const TAGS = {
  settings: "content:settings",
  navigation: "content:navigation",
  pages: "content:pages",
  products: "content:products",
  categories: "content:categories",
  process: "content:process",
  team: "content:team",
  values: "content:values",
  milestones: "content:milestones",
  impact: "content:impact",
  services: "content:services",
  faqs: "content:faqs",
  testimonials: "content:testimonials",
  partners: "content:partners",
  gallery: "content:gallery",
  posts: "content:posts",
  jobs: "content:jobs",
  languages: "content:languages",
} as const;

export type ContentTag = (typeof TAGS)[keyof typeof TAGS];
