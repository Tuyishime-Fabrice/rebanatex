/**
 * Row-level security and storage policy tests. They run against the local
 * Supabase stack (npm run db:start && npm run db:reset) using the keys in
 * .env.local, create throwaway staff accounts, and remove them afterwards.
 */
import { existsSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const isLocal = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(url);

const options = { auth: { persistSession: false, autoRefreshToken: false } };
const PASSWORD = `Rls-test-${randomUUID()}`;
type Role = "super_admin" | "admin" | "editor" | "hr";

describe.skipIf(!isLocal || !anonKey || !serviceKey)("row-level security (local Supabase)", () => {
  const service = createClient(url, serviceKey, options);
  const anon = createClient(url, anonKey, options);
  const users: Record<string, { id: string; client: SupabaseClient }> = {};

  async function staff(name: string, roles: Role[]) {
    const email = `rls-${name}-${Date.now()}@rebanatex.test`;
    const { data, error } = await service.auth.admin.createUser({ email, password: PASSWORD, email_confirm: true, user_metadata: { full_name: `RLS ${name}` } });
    if (error) throw error;
    if (roles.length) {
      const { error: roleError } = await service.from("user_roles").insert(roles.map((role) => ({ user_id: data.user.id, role })));
      if (roleError) throw roleError;
    }
    const client = createClient(url, anonKey, options);
    const { error: signInError } = await client.auth.signInWithPassword({ email, password: PASSWORD });
    if (signInError) throw signInError;
    users[name] = { id: data.user.id, client };
    return users[name];
  }

  beforeAll(async () => {
    await Promise.all([staff("super", ["super_admin"]), staff("admin", ["admin"]), staff("editor", ["editor"]), staff("hr", ["hr"]), staff("norole", [])]);
  });

  afterAll(async () => {
    await Promise.all(Object.values(users).map((user) => service.auth.admin.deleteUser(user.id)));
  });

  describe("anonymous visitors", () => {
    const privateTables = ["inquiries", "inquiry_items", "inquiry_notes", "contact_messages", "tour_requests", "job_applications", "job_application_files", "profiles", "user_roles", "activity_log", "rate_limits", "media_assets", "newsletter_subscribers"];

    it.each(privateTables)("cannot read %s", async (table) => {
      const { data, error } = await anon.from(table).select("*").limit(1);
      expect(error !== null || (data ?? []).length === 0).toBe(true);
    });

    it("cannot write submissions directly (only the server can)", async () => {
      const { error } = await anon.from("inquiries").insert({ type: "general", full_name: "Direct", email: "x@example.com", message: "Bypassing the form", consent_given: true });
      expect(error).not.toBeNull();
      const { error: msgError } = await anon.from("contact_messages").insert({ full_name: "Direct", email: "x@example.com", subject: "Hi", message: "Bypassing the form", consent_given: true });
      expect(msgError).not.toBeNull();
    });

    it("cannot add newsletter addresses directly", async () => {
      const { error } = await anon.from("newsletter_subscribers").insert({ email: "direct@example.com", consent_given: true });
      expect(error).not.toBeNull();
    });

    it("cannot call the rate-limit function", async () => {
      const { error } = await anon.rpc("consume_rate_limit", { p_key: "x", p_max: 1, p_window_seconds: 60 });
      expect(error).not.toBeNull();
    });

    it("sees only published products", async () => {
      const [{ count: visible }, { count: published }] = await Promise.all([
        anon.from("products").select("id", { count: "exact", head: true }),
        service.from("products").select("id", { count: "exact", head: true }).eq("status", "published"),
      ]);
      expect(visible).toBe(published);
      const { data: drafts } = await anon.from("products").select("id").neq("status", "published");
      expect(drafts).toEqual([]);
    });

    it("sees only published and verified impact figures", async () => {
      const { data } = await anon.from("impact_metrics").select("is_published, is_verified");
      for (const row of data ?? []) expect(row.is_published && row.is_verified).toBe(true);
    });

    it("cannot read internal notification recipients", async () => {
      const { error } = await anon.from("site_settings").select("notification_emails").maybeSingle();
      expect(error).not.toBeNull();
      const { data } = await anon.from("site_settings").select("company_name").maybeSingle();
      expect(data?.company_name).toBeTruthy();
    });

    it("cannot list or download application documents", async () => {
      const { data } = await anon.storage.from("job-applications").list("applications");
      expect(data ?? []).toEqual([]);
      const { error } = await anon.storage.from("job-applications").download("applications/anything.pdf");
      expect(error).not.toBeNull();
    });

    it("cannot upload website images", async () => {
      const { error } = await anon.storage.from("media").upload(`rls/${randomUUID()}.png`, new Blob(["x"], { type: "image/png" }));
      expect(error).not.toBeNull();
    });
  });

  describe("signed-in user without a role", () => {
    it("is treated like a visitor", async () => {
      const { client } = users.norole;
      expect((await client.from("inquiries").select("id")).data ?? []).toEqual([]);
      expect((await client.from("profiles").select("id")).data?.map((row) => row.id)).toEqual([users.norole.id]);
      const { error } = await client.storage.from("media").upload(`rls/${randomUUID()}.png`, new Blob(["x"], { type: "image/png" }));
      expect(error).not.toBeNull();
    });

    it("cannot grant itself a role", async () => {
      const { error } = await users.norole.client.from("user_roles").insert({ user_id: users.norole.id, role: "super_admin" });
      expect(error).not.toBeNull();
    });
  });

  describe("editor", () => {
    it("manages content", async () => {
      const slug = `rls-test-${Date.now()}`;
      const { data, error } = await users.editor.client.from("products").insert({ slug, status: "draft", price_type: "on_request" }).select("id").single();
      expect(error).toBeNull();
      expect((await users.editor.client.from("products").delete().eq("id", data!.id)).error).toBeNull();
    });

    it("cannot read inquiries, messages, visits or applications", async () => {
      for (const table of ["inquiries", "contact_messages", "tour_requests", "job_applications"]) {
        expect((await users.editor.client.from(table).select("id")).data ?? [], table).toEqual([]);
      }
    });

    it("cannot verify impact figures", async () => {
      const { data: metric } = await service.from("impact_metrics").select("id").limit(1).maybeSingle();
      if (!metric) return;
      const { error } = await users.editor.client.from("impact_metrics").update({ is_verified: true }).eq("id", metric.id);
      expect(error?.code).toBe("42501");
    });

    it("cannot change site settings or staff roles", async () => {
      const { data } = await users.editor.client.from("site_settings").update({ company_name: "Hacked" }).eq("id", true).select("id");
      expect(data ?? []).toEqual([]);
      expect((await users.editor.client.from("user_roles").insert({ user_id: users.editor.id, role: "admin" })).error).not.toBeNull();
    });

    it("cannot open application documents", async () => {
      const { data } = await users.editor.client.storage.from("job-applications").list("applications");
      expect(data ?? []).toEqual([]);
    });
  });

  describe("HR", () => {
    it("reads applications but not inquiries", async () => {
      const { error } = await users.hr.client.from("job_applications").select("id").limit(1);
      expect(error).toBeNull();
      expect((await users.hr.client.from("inquiries").select("id")).data ?? []).toEqual([]);
    });

    it("cannot edit products", async () => {
      const { data } = await users.hr.client.from("products").update({ is_featured: true }).neq("id", "00000000-0000-0000-0000-000000000000").select("id");
      expect(data ?? []).toEqual([]);
    });
  });

  describe("admin", () => {
    it("handles inquiries and settings", async () => {
      expect((await users.admin.client.from("inquiries").select("id").limit(1)).error).toBeNull();
      const { data } = await users.admin.client.from("site_settings").update({ updated_at: new Date().toISOString() }).eq("id", true).select("id");
      expect(data?.length).toBe(1);
    });

    it("cannot manage staff roles or deactivate accounts", async () => {
      expect((await users.admin.client.from("user_roles").insert({ user_id: users.editor.id, role: "hr" })).error).not.toBeNull();
      // RLS hides other people's profiles from updates: the change matches no row.
      await users.admin.client.from("profiles").update({ is_active: false }).eq("id", users.editor.id);
      const { data } = await service.from("profiles").select("is_active").eq("id", users.editor.id).single();
      expect(data?.is_active).toBe(true);
    });
  });

  describe("activity log", () => {
    it("shows administrators everything and other staff only their own entries", async () => {
      await users.editor.client.from("activity_log").insert({ actor_id: users.editor.id, action: "test", entity_type: "test", summary: "editor entry" });
      await users.hr.client.from("activity_log").insert({ actor_id: users.hr.id, action: "test", entity_type: "test", summary: "hr entry" });
      const editorView = (await users.editor.client.from("activity_log").select("actor_id")).data ?? [];
      expect(editorView.every((row) => row.actor_id === users.editor.id)).toBe(true);
      const adminView = (await users.admin.client.from("activity_log").select("actor_id").in("actor_id", [users.editor.id, users.hr.id])).data ?? [];
      expect(new Set(adminView.map((row) => row.actor_id)).size).toBe(2);
    });

    it("cannot be written in someone else's name", async () => {
      const { error } = await users.editor.client.from("activity_log").insert({ actor_id: users.hr.id, action: "test", entity_type: "test", summary: "forged" });
      expect(error).not.toBeNull();
    });
  });

  describe("super admin", () => {
    it("deactivation removes access immediately", async () => {
      const target = await staff("deactivated", ["admin"]);
      expect((await target.client.from("inquiries").select("id").limit(1)).error).toBeNull();
      expect((await users.super.client.from("profiles").update({ is_active: false }).eq("id", target.id)).error).toBeNull();
      expect((await target.client.from("inquiries").select("id")).data ?? []).toEqual([]);
    });

    it("can grant and revoke roles", async () => {
      expect((await users.super.client.from("user_roles").insert({ user_id: users.norole.id, role: "editor" })).error).toBeNull();
      expect((await users.super.client.from("user_roles").delete().eq("user_id", users.norole.id).eq("role", "editor")).error).toBeNull();
    });
  });
});
