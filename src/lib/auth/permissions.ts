import type { AppRole } from "@/lib/supabase/types";

/**
 * Dashboard capabilities and the roles that grant them. These mirror the
 * database helpers (can_manage_content, can_manage_operations, ...) used by
 * row-level security, so the UI and the database agree. super_admin has
 * every capability.
 */
export const CAPABILITIES = {
  /** Products, pages, media and all public content. */
  content: ["admin", "editor"],
  /** Inquiries, quotations, contact messages and factory visits. */
  operations: ["admin"],
  /** Job openings and applications. */
  recruitment: ["admin", "hr"],
  /** Verifying impact figures, milestones and certifications. */
  verification: ["admin"],
  /** Company details, contact channels and notification recipients (mirrors can_manage_operations). */
  settings: ["admin"],
  /** Staff accounts and roles. */
  users: [],
} as const satisfies Record<string, readonly AppRole[]>;

export type Capability = keyof typeof CAPABILITIES;

export const ROLE_LABELS: Record<AppRole, string> = {
  super_admin: "Super administrator",
  admin: "Administrator",
  editor: "Content editor",
  hr: "Recruitment (HR)",
};

export const ROLE_DESCRIPTIONS: Record<AppRole, string> = {
  super_admin: "Full access, including staff accounts and roles.",
  admin: "Content, inquiries, visits, recruitment, verification and settings.",
  editor: "Products, pages, gallery, news and other public content.",
  hr: "Job openings and applications only.",
};

export function can(roles: readonly AppRole[], capability: Capability): boolean {
  if (roles.includes("super_admin")) return true;
  const allowed: readonly AppRole[] = CAPABILITIES[capability];
  return roles.some((role) => allowed.includes(role));
}
