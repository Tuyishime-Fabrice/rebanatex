import { describe, expect, it } from "vitest";
import { buildMetadata, jsonLd, localizedPath } from "@/lib/seo";
import { slugify, truncate, whatsappLink } from "@/lib/utils";

describe("localizedPath", () => {
  it("keeps English unprefixed and prefixes other languages", () => {
    expect(localizedPath("en", "/")).toBe("/");
    expect(localizedPath("en", "/products")).toBe("/products");
    expect(localizedPath("fr", "/")).toBe("/fr");
    expect(localizedPath("fr", "/products")).toBe("/fr/products");
  });
});

describe("buildMetadata", () => {
  it("sets canonical, hreflang alternates and a default sharing image", () => {
    const meta = buildMetadata({ locale: "fr", path: "/about", title: "À propos" });
    expect(meta.alternates?.canonical).toBe("https://example.test/fr/about");
    expect(meta.alternates?.languages).toMatchObject({ en: "https://example.test/about", fr: "https://example.test/fr/about", "x-default": "https://example.test/about" });
    expect(JSON.stringify(meta.openGraph)).toContain("https://example.test/api/og/fr");
    expect(meta.robots).toBeUndefined();
  });

  it("marks pages noindex on request", () => {
    expect(buildMetadata({ locale: "en", path: "/quote", title: "Quote", noIndex: true }).robots).toMatchObject({ index: false });
  });
});

describe("jsonLd", () => {
  it("cannot break out of the script tag", () => {
    const out = jsonLd({ name: "</script><script>alert(1)</script>" });
    expect(out).not.toContain("</script>");
    expect(JSON.parse(out).name).toBe("</script><script>alert(1)</script>");
  });
});

describe("utils", () => {
  it("slugifies names with accents and symbols", () => {
    expect(slugify("Tissu tissé à la main — 100% fibre!")).toBe("tissu-tisse-a-la-main-100-fibre");
  });

  it("builds WhatsApp links from formatted numbers", () => {
    expect(whatsappLink("+250 788 123 456", "Hello there")).toBe("https://wa.me/250788123456?text=Hello%20there");
  });

  it("truncates with an ellipsis", () => {
    expect(truncate("abcdef", 4)).toBe("abc…");
    expect(truncate("abc", 4)).toBe("abc");
  });
});
