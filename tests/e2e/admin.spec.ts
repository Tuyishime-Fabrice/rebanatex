import { expect, test } from "@playwright/test";
import { readUsers, signIn } from "./support";

test.describe("dashboard access", () => {
  test("rejects wrong passwords without revealing which part was wrong", async ({ page }) => {
    await page.goto("/admin/login");
    await page.getByLabel("Email address").fill(readUsers().editor.email);
    await page.getByLabel("Password").fill("not-the-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText("The email address or password is incorrect.")).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("editors manage content but cannot open requests, recruitment or staff", async ({ page }) => {
    await signIn(page, readUsers().editor.email);
    const nav = page.getByRole("navigation", { name: "Dashboard" });
    await expect(nav.getByRole("link", { name: "Products" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Inquiries & quotes" })).toHaveCount(0);
    for (const path of ["/admin/inquiries", "/admin/applications", "/admin/users", "/admin/settings"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/admin\/denied/);
    }
  });

  test("HR sees only recruitment", async ({ page }) => {
    await signIn(page, readUsers().hr.email);
    const nav = page.getByRole("navigation", { name: "Dashboard" }).filter({ visible: true });
    await expect(nav.getByRole("link", { name: "Applications" })).toBeVisible();
    const links = (await nav.getByRole("link").allTextContents()).map((text) => text.trim());
    expect(links).toEqual(["Overview", "Job openings", "Applications", "Activity log"]);
  });

  test("application documents are only reachable by recruiters", async ({ page, browser }) => {
    await signIn(page, readUsers().hr.email);
    await page.goto("/admin/applications");
    await expect(page.locator("table tbody tr").first()).toBeVisible();
    const first = page.locator("table a").first();
    test.skip((await first.count()) === 0, "No applications yet");
    await first.click();
    await expect(page.getByRole("heading", { name: "Documents" })).toBeVisible();
    const download = page.getByRole("link", { name: /Download/ }).first();
    test.skip((await download.count()) === 0, "Application has no documents");
    const href = (await download.getAttribute("href"))!;
    const ok = await page.request.get(href, { maxRedirects: 0 });
    expect(ok.status()).toBe(303);
    expect(ok.headers().location).toContain("token=");

    const visitor = await browser.newContext();
    const anonymous = await visitor.request.get(href, { maxRedirects: 0 });
    expect(anonymous.headers().location ?? "").toContain("/admin/login");
    await visitor.close();
  });

  test("admins update an inquiry status and add a note", async ({ page }) => {
    await signIn(page, readUsers().admin.email);
    await page.goto("/admin/inquiries");
    await expect(page.locator("table tbody tr").first()).toBeVisible();
    const first = page.locator("table a").first();
    test.skip((await first.count()) === 0, "No inquiries yet");
    await first.click();
    await page.getByLabel("Status").filter({ visible: true }).selectOption("in_progress");
    await page.getByRole("button", { name: /Save|Update/ }).first().click();
    await expect(page.getByText("Inquiry updated")).toBeVisible();
    const note = `Called the customer (e2e ${Date.now()}).`;
    await page.getByLabel("Add an internal note").filter({ visible: true }).fill(note);
    await page.getByRole("button", { name: "Add note" }).click();
    await expect(page.getByText(note)).toBeVisible();
  });

  test("site settings reject invalid values", async ({ page }) => {
    await signIn(page, readUsers().admin.email);
    await page.goto("/admin/settings");
    await page.getByLabel("WhatsApp number").fill("not a number");
    await page.getByRole("button", { name: "Save settings" }).click();
    await expect(page.getByText(/Use international format/)).toBeVisible();
  });

  test("super admins see staff management; admins do not", async ({ page }) => {
    await signIn(page, readUsers().super.email);
    await page.goto("/admin/users");
    await expect(page.getByRole("heading", { name: "Staff & roles" })).toBeVisible();
    await expect(page.locator("tr", { hasText: readUsers().editor.email })).toBeVisible();
    await page.context().clearCookies();
    await signIn(page, readUsers().admin.email);
    await page.goto("/admin/users");
    await expect(page).toHaveURL(/\/admin\/denied/);
  });
});
