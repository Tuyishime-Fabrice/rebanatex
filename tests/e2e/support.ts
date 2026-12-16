import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { expect, type Page } from "@playwright/test";

export const STATE_FILE = "test-results/.e2e-users.json";
export const PASSWORD = "E2E-local-password-1";
export type E2EUsers = Record<"super" | "admin" | "editor" | "hr", { id: string; email: string }>;
export interface E2EFixtures {
  inquiryId: string;
  applicationId: string;
  filePath: string;
}
export const FIXTURES_FILE = "test-results/.e2e-fixtures.json";

export function loadEnv() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  if (!/^http:\/\/(127\.0\.0\.1|localhost)/.test(url) || !serviceKey) {
    throw new Error("E2E tests need a local Supabase stack: set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local (see README).");
  }
  return createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
}

export function readUsers(): E2EUsers {
  return JSON.parse(readFileSync(STATE_FILE, "utf8")) as E2EUsers;
}
export function writeUsers(users: E2EUsers) {
  writeFileSync(STATE_FILE, JSON.stringify(users));
}

/** Public forms reject submissions made faster than a human could (3 s). */
export async function waitMinimumFillTime(page: Page) {
  await page.waitForTimeout(3_200);
}

/**
 * Signs in once per account and reuses the session afterwards, so the suite
 * stays under the login rate limit (10 attempts per 15 minutes per IP).
 */
export async function signIn(page: Page, email: string) {
  const stateFile = `test-results/.auth-${createHash("sha256").update(email).digest("hex").slice(0, 12)}.json`;
  if (existsSync(stateFile)) {
    await page.context().addCookies(JSON.parse(readFileSync(stateFile, "utf8")).cookies);
    await page.goto("/admin");
    if (!new URL(page.url()).pathname.startsWith("/admin/login")) return;
  }
  await page.goto("/admin/login");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).not.toHaveURL(/\/admin\/login/);
  await page.context().storageState({ path: stateFile });
}
