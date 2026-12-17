import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { readUsers, signIn } from "./support";

const PUBLIC = ["/", "/about", "/process", "/materials", "/products", "/business", "/sustainability", "/gallery", "/careers", "/news", "/contact", "/visit", "/faq", "/quote"];

async function audit(page: import("@playwright/test").Page) {
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  return results.violations.map((violation) => ({ id: violation.id, impact: violation.impact, targets: violation.nodes.slice(0, 3).map((node) => node.target.join(" ")) }));
}

test.describe("accessibility (axe, WCAG 2.2 AA)", () => {
  for (const path of PUBLIC) {
    test(`public ${path}`, async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      expect(await audit(page)).toEqual([]);
    });
  }

  test("product detail", async ({ page }) => {
    await page.goto("/products");
    await page.locator("main article a").first().click();
    await page.waitForLoadState("networkidle");
    expect(await audit(page)).toEqual([]);
  });

  for (const path of ["/admin/login", "/admin", "/admin/inquiries", "/admin/content/products", "/admin/settings"]) {
    test(`dashboard ${path}`, async ({ page }) => {
      if (path !== "/admin/login") await signIn(page, readUsers().admin.email);
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      expect(await audit(page)).toEqual([]);
    });
  }
});
