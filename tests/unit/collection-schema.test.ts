import { describe, expect, it } from "vitest";
import { getCollection, COLLECTIONS, type CollectionConfig, type FieldConfig } from "@/lib/admin/collections";
import { coerceField, parseSubmission } from "@/lib/admin/collection-schema";

const field = (overrides: Partial<FieldConfig>): FieldConfig => ({ name: "x", label: "X", type: "text", ...overrides }) as FieldConfig;

describe("coerceField", () => {
  it("handles required and optional empties", () => {
    expect(coerceField(field({ required: true }), "  ")).toEqual({ error: "This field is required." });
    expect(coerceField(field({}), "")).toEqual({ value: null });
  });

  it("validates slugs", () => {
    expect(coerceField(field({ type: "slug" }), "woven-fabric")).toEqual({ value: "woven-fabric" });
    expect("error" in coerceField(field({ type: "slug" }), "Woven Fabric")).toBe(true);
    expect("error" in coerceField(field({ type: "slug" }), "a--b")).toBe(true);
  });

  it("parses numbers with bounds", () => {
    expect(coerceField(field({ type: "number" }), "12,5")).toEqual({ value: 12.5 });
    expect("error" in coerceField(field({ type: "integer" }), "1.5")).toBe(true);
    expect("error" in coerceField(field({ type: "integer", min: 0 }), "-1")).toBe(true);
  });

  it("treats datetime-local input as Kigali time", () => {
    expect(coerceField(field({ type: "datetime" }), "2027-01-10T09:30")).toEqual({ value: "2027-01-10T07:30:00.000Z" });
  });

  it("only accepts images from the expected bucket and refuses path traversal", () => {
    const image = field({ type: "image", bucket: "product-images" } as Partial<FieldConfig>);
    expect(coerceField(image, "product-images/2026-12/abc.webp")).toEqual({ value: "product-images/2026-12/abc.webp" });
    expect("error" in coerceField(image, "media/2026-12/abc.webp")).toBe(true);
    expect("error" in coerceField(image, "product-images/../job-applications/x.pdf")).toBe(true);
  });

  it("restricts link targets to safe schemes", () => {
    const href = field({ type: "href" });
    expect(coerceField(href, "/about")).toEqual({ value: "/about" });
    expect(coerceField(href, "mailto:sales@example.com")).toEqual({ value: "mailto:sales@example.com" });
    expect("error" in coerceField(href, "javascript:alert(1)")).toBe(true);
  });

  it("splits list fields into unique trimmed lines with limits", () => {
    const list = field({ type: "list", max: 10, maxItems: 2 } as Partial<FieldConfig>);
    expect(coerceField(list, " Bags \n\nBags\nShoes ")).toEqual({ value: ["Bags", "Shoes"] });
    expect("error" in coerceField(list, "a\nb\nc")).toBe(true);
    expect("error" in coerceField(list, "this entry is far too long")).toBe(true);
    expect(coerceField(list, "")).toEqual({ value: [] });
  });

  it("only accepts declared select options", () => {
    const select = field({ type: "select", options: [{ value: "draft", label: "Draft" }] } as Partial<FieldConfig>);
    expect(coerceField(select, "draft")).toEqual({ value: "draft" });
    expect("error" in coerceField(select, "published")).toBe(true);
  });
});

describe("parseSubmission", () => {
  const products = getCollection("products")!;
  const options = { isNew: true, locales: ["en", "fr"], defaultLocale: "en", allowedField: () => true };

  function productForm(values: Record<string, string>) {
    const form = new FormData();
    for (const [key, value] of Object.entries(values)) form.set(key, value);
    return form;
  }

  it("requires a price unless the product is price-on-request", () => {
    const form = productForm({ "f.slug": "bag", "f.price_type": "fixed", "f.status": "draft", "t.en.name": "Bag" });
    const parsed = parseSubmission(products, form, options);
    expect(parsed.fieldErrors["f.price"]).toMatch(/price/i);
  });

  it("drops an empty non-default translation and keeps the default", () => {
    const form = productForm({ "f.slug": "bag", "f.price_type": "on_request", "f.status": "draft", "t.en.name": "Bag" });
    const parsed = parseSubmission(products, form, options);
    expect(parsed.translations.fr).toBeNull();
    expect(parsed.translations.en?.name).toBe("Bag");
  });

  // A minimal collection with a verification flag, as used for verified claims.
  const verified: CollectionConfig = {
    key: "claims",
    group: "website",
    label: "Claims",
    singular: "claim",
    description: "",
    table: "claims",
    capability: "content",
    tags: [],
    title: { source: "base", field: "name" },
    listColumns: [],
    orderBy: [],
    fields: [
      { name: "is_verified", label: "Verified", type: "checkbox", capability: "verification", default: false },
      { name: "is_published", label: "Published", type: "checkbox", default: false },
    ],
    translatedFields: [],
  };

  it("refuses to publish an unverified record", () => {
    const collection = verified;
    const form = new FormData();
    form.set("f.is_published", "on");
    const parsed = parseSubmission(collection, form, { ...options, allowedField: () => true });
    expect(parsed.fieldErrors["f.is_published"]).toMatch(/verified/i);
  });

  it("skips fields the user may not change", () => {
    const collection = verified;
    const form = new FormData();
    form.set("f.is_verified", "on");
    const parsed = parseSubmission(collection, form, { ...options, allowedField: (f) => f.capability !== "verification" });
    expect("is_verified" in parsed.base).toBe(false);
  });
});

describe("collection config", () => {
  it("guards every verification flag with the verification capability", () => {
    for (const collection of COLLECTIONS) {
      const flag = collection.fields.find((f) => f.name === "is_verified");
      if (flag) expect(flag.capability, collection.key).toBe("verification");
    }
  });

  it("has unique keys", () => {
    const keys = COLLECTIONS.map((c) => c.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
