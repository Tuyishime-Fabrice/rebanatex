import { describe, expect, it } from "vitest";
import { ADMIN_NAV } from "@/lib/admin/nav";
import { CAPABILITIES, can } from "@/lib/auth/permissions";
import { loadMessages } from "@/i18n/messages";
import en from "@/messages/en.json";

describe("permissions", () => {
  it("gives super admins every capability", () => {
    for (const capability of Object.keys(CAPABILITIES) as (keyof typeof CAPABILITIES)[]) expect(can(["super_admin"], capability)).toBe(true);
  });

  it("keeps editors away from requests, recruitment, verification and staff", () => {
    expect(can(["editor"], "content")).toBe(true);
    for (const capability of ["operations", "recruitment", "verification", "settings", "users"] as const) expect(can(["editor"], capability)).toBe(false);
  });

  it("limits HR to recruitment", () => {
    expect(can(["hr"], "recruitment")).toBe(true);
    for (const capability of ["content", "operations", "verification", "settings", "users"] as const) expect(can(["hr"], capability)).toBe(false);
  });

  it("only lets super admins manage staff", () => {
    expect(can(["admin"], "users")).toBe(false);
  });

  it("grants nothing without a role", () => {
    expect(can([], "content")).toBe(false);
  });

  it("uses only known capabilities in the navigation", () => {
    for (const item of ADMIN_NAV.flatMap((group) => group.items)) if (item.capability) expect(Object.keys(CAPABILITIES)).toContain(item.capability);
  });
});

describe("dictionaries", () => {
  it("falls back to English for keys missing in a translation", async () => {
    const rw = await loadMessages("rw");
    expect(rw.nav.home).toBe(en.nav.home);
  });

  it("uses the French translation where present", async () => {
    const fr = await loadMessages("fr");
    expect(fr.nav.home).toBe("Accueil");
    expect(fr.forms.inquirySuccess).toContain("{reference}");
  });
});
