import { expect, test } from "@playwright/test";
import { waitMinimumFillTime } from "./support";

// Each test waits for "networkidle" after navigating: forms only validate and
// submit through JavaScript once the page is hydrated.

// Minimal valid PDF for the CV upload.
const PDF = Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n");

test.describe("public forms", () => {
  test("contact form shows field errors and does not submit invalid data", async ({ page }) => {
    await page.goto("/contact");
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: "Submit", exact: true }).click();
    await expect(page.getByText("Please correct the highlighted fields.")).toBeVisible();
    await expect(page.getByText("Your message has been sent")).toHaveCount(0);
  });

  test("contact form confirms only after the server saved the message", async ({ page }) => {
    await page.goto("/contact");
    await page.waitForLoadState("networkidle");
    await page.getByLabel("Full name").fill("E2E Visitor");
    await page.getByRole("main").getByLabel("Email address").fill("visitor@example.com");
    await page.getByLabel("Subject").fill("Automated test");
    await page.locator("textarea[name=message]").fill("This message was sent by the automated test suite.");
    await page.getByRole("checkbox").check();
    await waitMinimumFillTime(page);
    await page.getByRole("button", { name: "Submit", exact: true }).click();
    await expect(page.getByText("Your message has been sent")).toBeVisible();
  });

  test("submitting instantly is treated as spam and nothing is confirmed", async ({ page }) => {
    await page.goto("/contact");
    await page.waitForLoadState("networkidle");
    await page.getByLabel("Full name").fill("Fast Bot");
    await page.getByRole("main").getByLabel("Email address").fill("bot@example.com");
    await page.getByLabel("Subject").fill("Spam");
    await page.locator("textarea[name=message]").fill("Buy now buy now buy now buy now.");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Submit", exact: true }).click();
    await expect(page.getByText("Your submission could not be verified")).toBeVisible();
    await expect(page.getByText("Your message has been sent")).toHaveCount(0);
  });

  test("cart collects products and check out sends an order request", async ({ page }) => {
    await page.goto("/products");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("main article a").first()).toBeVisible();
    const links = await page.locator("main article a").evaluateAll((anchors) => [...new Set(anchors.map((a) => a.getAttribute("href")))].slice(0, 2));
    for (const href of links) {
      await page.goto(href!);
      await page.waitForLoadState("networkidle");
      await page.waitForLoadState("networkidle");
      await page.getByRole("button", { name: /^Add to bag/ }).click();
      await expect(page.getByRole("button", { name: /Added to bag/ })).toBeVisible();
    }
    await page.getByRole("button", { name: /Purchase Cart/ }).click();
    const cart = page.getByRole("dialog", { name: "Purchase Cart" });
    await expect(cart.getByText("Subtotal:")).toBeVisible();
    await cart.getByRole("link", { name: "Check out" }).click();
    await page.waitForURL(/\/quote/);
    await page.waitForLoadState("networkidle");
    await expect(page.getByText(`${links.length} items`)).toBeVisible();
    await page.locator("#quote-list-heading").locator("..").getByLabel("Quantity", { exact: true }).first().fill("50");
    // Scope to the check-out form: client navigation keeps the previous page mounted but hidden.
    const checkout = page.locator("#quote-form");
    await checkout.getByLabel("Full name").fill("E2E Buyer");
    await checkout.getByLabel("Email address").fill("buyer@example.com");
    await checkout.locator("textarea[name=message]").fill("Please deliver these items to Kigali.");
    await checkout.getByRole("checkbox").check();
    await waitMinimumFillTime(page);
    await checkout.getByRole("button", { name: "Send order request" }).click();
    await expect(page.getByText(/Your order request has been sent\. Your reference is RBX-\d{4}-\d+/)).toBeVisible();
  });

  test("newsletter sign-up confirms only after saving", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const footer = page.locator("footer");
    await footer.getByRole("button", { name: "Subscribe" }).click();
    await expect(footer.getByRole("alert")).toBeVisible();
    await footer.getByLabel("Email address for the newsletter").fill(`news-${Date.now()}@example.com`);
    await waitMinimumFillTime(page);
    await footer.getByRole("button", { name: "Subscribe" }).click();
    await expect(footer.getByText("Thank you — you are subscribed.")).toBeVisible();
  });

  test("business inquiry preselects the service from the link", async ({ page }) => {
    await page.goto("/business?type=bulk_order#inquiry");
    await page.waitForLoadState("networkidle");
    await expect(page.getByLabel("Type of inquiry")).toHaveValue("bulk_order");
  });

  test("factory visit requests are pending, never auto-confirmed", async ({ page }) => {
    await page.goto("/visit");
    await page.waitForLoadState("networkidle");
    const date = new Date(Date.now() + 10 * 864e5).toISOString().slice(0, 10);
    await page.getByLabel("Full name").fill("E2E School");
    await page.getByRole("main").getByLabel("Email address").fill("school@example.com");
    await page.getByLabel("Phone number").fill("+250 788 123 456");
    await page.getByLabel("Preferred date").fill(date);
    await page.getByLabel("Number of visitors").fill("25");
    await page.getByLabel("Purpose of the visit").fill("Students want to learn about banana fibre processing.");
    await page.getByRole("checkbox").check();
    await waitMinimumFillTime(page);
    await page.getByRole("button", { name: "Submit visit request" }).click();
    await expect(page.getByText(/It is not yet confirmed/)).toBeVisible();
  });

  test("job application uploads a CV privately", async ({ page }) => {
    await page.goto("/careers");
    await page.waitForLoadState("networkidle");
    const role = page.locator("main a[href*='/careers/']").first();
    test.skip((await role.count()) === 0, "No open positions in the database");
    await role.click();
    await page.getByLabel("Full name").fill("E2E Applicant");
    await page.getByRole("main").getByLabel("Email address").fill(`applicant-${Date.now()}@example.com`);
    await page.getByLabel("Phone number").fill("+250 788 123 457");
    await page.getByLabel(/CV/).setInputFiles({ name: "cv.pdf", mimeType: "application/pdf", buffer: PDF });
    await page.getByRole("checkbox").check();
    await waitMinimumFillTime(page);
    await page.getByRole("button", { name: "Submit application" }).click();
    await expect(page.getByText(/reference APP-\d{4}-\d+/)).toBeVisible({ timeout: 20_000 });
  });
});
