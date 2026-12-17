import { expect, test } from "@playwright/test";

const PAGES = ["/", "/about", "/process", "/materials", "/products", "/business", "/sustainability", "/gallery", "/careers", "/news", "/contact", "/visit", "/faq", "/privacy"];

test.describe("public pages", () => {
  for (const path of PAGES) {
    test(`${path} renders with one h1, a language and a canonical URL`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(String(error)));
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("html")).toHaveAttribute("lang", "en");
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /^https?:\/\//);
      await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
      expect(errors).toEqual([]);
    });
  }

  test("unknown pages return 404", async ({ page }) => {
    const response = await page.goto("/this-page-does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Page not found");
  });

  test("unknown products are not indexed", async ({ page }) => {
    await page.goto("/products/does-not-exist");
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
  });

  test("navigation works on every screen size", async ({ page, isMobile }) => {
    await page.goto("/");
    // The menu button works once the page is interactive (hydrated).
    await page.waitForLoadState("networkidle");
    if (isMobile) {
      await page.getByRole("button", { name: "Open menu" }).click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await dialog.getByRole("link", { name: "Shop", exact: true }).click();
    } else {
      await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Shop", exact: true }).click();
    }
    await expect(page).toHaveURL(/\/products$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("product search and filters narrow the catalogue", async ({ page }) => {
    await page.goto("/products");
    // Results stream in after the page shell.
    await expect(page.locator("main article").first()).toBeVisible();
    await page.getByLabel("Search products").fill("zzzz-no-such-product");
    await page.getByLabel("Search products").press("Enter");
    await expect(page.getByText("No products match your search.")).toBeVisible();
  });

  test("product detail shows specifications and an inquiry form", async ({ page }) => {
    await page.goto("/products");
    await page.locator("main article a").first().click();
    // (clicking waits for the streamed results)
    await expect(page).toHaveURL(/\/products\/[a-z0-9-]+$/);
    await expect(page.locator("#inquiry form")).toBeVisible();
    const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(jsonLd.some((text) => text.includes('"@type":"Product"'))).toBe(true);
  });

  test("category chips filter the catalogue and show counts", async ({ page }) => {
    await page.goto("/products");
    const chip = page.getByRole("navigation", { name: "Category" }).getByRole("link").nth(1);
    const label = (await chip.textContent())!.trim();
    const count = Number(label.match(/(\d+)$/)?.[1]);
    await chip.click();
    await expect(page).toHaveURL(/category=/);
    await expect(page.locator("main article")).toHaveCount(count);
  });

  test("the header bag opens the quotation list", async ({ page }) => {
    await page.goto("/products");
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: /Your quotation list/ }).click();
    await expect(page.getByRole("dialog", { name: "Your quotation list" })).toBeVisible();
    await expect(page.getByText("Your quotation list is empty.")).toBeVisible();
  });

  test("sitemap and robots are served", async ({ request }) => {
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.ok()).toBe(true);
    expect(await sitemap.text()).toContain("/products/");
    const robots = await request.get("/robots.txt");
    expect(await robots.text()).toContain("Disallow: /admin");
  });

  test("the admin area is never public", async ({ page }) => {
    await page.goto("/admin/inquiries");
    await expect(page).toHaveURL(/\/admin\/login/);
  });
});
