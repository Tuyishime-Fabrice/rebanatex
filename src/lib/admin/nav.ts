import type { Capability } from "@/lib/auth/permissions";

export interface AdminNavItem {
  href: string;
  label: string;
  icon: string;
  capability?: Capability;
}

export interface AdminNavGroup {
  label: string;
  items: AdminNavItem[];
}

export const ADMIN_NAV: AdminNavGroup[] = [
  { label: "", items: [{ href: "/admin", label: "Overview", icon: "layout-dashboard" }] },
  {
    label: "Requests",
    items: [
      { href: "/admin/inquiries", label: "Inquiries & quotes", icon: "inbox", capability: "operations" },
      { href: "/admin/messages", label: "Contact messages", icon: "mail", capability: "operations" },
      { href: "/admin/visits", label: "Factory visits", icon: "calendar", capability: "operations" },
      { href: "/admin/subscribers", label: "Newsletter", icon: "mail-plus", capability: "operations" },
    ],
  },
  {
    label: "Catalogue",
    items: [
      { href: "/admin/content/products", label: "Products", icon: "package", capability: "content" },
      { href: "/admin/content/categories", label: "Categories", icon: "tags", capability: "content" },
    ],
  },
  {
    label: "Website",
    items: [
      { href: "/admin/content/pages", label: "Pages", icon: "file-text", capability: "content" },
      { href: "/admin/content", label: "Content library", icon: "layers", capability: "content" },
      { href: "/admin/media", label: "Media", icon: "image", capability: "content" },
    ],
  },
  {
    label: "Recruitment",
    items: [
      { href: "/admin/content/jobs", label: "Job openings", icon: "briefcase", capability: "recruitment" },
      { href: "/admin/applications", label: "Applications", icon: "users", capability: "recruitment" },
    ],
  },
  {
    label: "Administration",
    items: [
      { href: "/admin/settings", label: "Site settings", icon: "settings", capability: "settings" },
      { href: "/admin/users", label: "Staff & roles", icon: "shield", capability: "users" },
      { href: "/admin/activity", label: "Activity log", icon: "history" },
    ],
  },
];
