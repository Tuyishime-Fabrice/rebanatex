import { describe, expect, it } from "vitest";
import {
  applicationFieldsSchema,
  applicationPrepareSchema,
  contactSchema,
  earliestVisitDate,
  inquirySchema,
  parseValidationMessage,
  tourSchema,
} from "@/lib/validation/public-forms";

const spam = { website: "", startedAt: Date.now() - 10_000, locale: "en" };
const PRODUCT = "20000000-0000-0000-0000-000000000006";
const firstError = (result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }, path: string) =>
  result.error?.issues.find((issue) => issue.path.join(".") === path)?.message;

describe("contact form", () => {
  const valid = { fullName: "Aline Uwase", email: "Aline@Example.RW ", subject: "Hello", message: "I would like to know more.", consent: true, ...spam };

  it("accepts a valid message and normalises the email", () => {
    const result = contactSchema.safeParse(valid);
    expect(result.success).toBe(true);
    expect(result.data?.email).toBe("aline@example.rw");
  });

  it("requires consent", () => {
    expect(firstError(contactSchema.safeParse({ ...valid, consent: false }), "consent")).toBe("consent");
  });

  it("rejects a filled honeypot", () => {
    expect(contactSchema.safeParse({ ...valid, website: "http://spam.example" }).success).toBe(false);
  });

  it("returns translatable length errors", () => {
    expect(firstError(contactSchema.safeParse({ ...valid, message: "short" }), "message")).toBe("tooShort:10");
  });

  it("validates international phone numbers when given", () => {
    expect(contactSchema.safeParse({ ...valid, phone: "+250 788 123 456" }).success).toBe(true);
    expect(contactSchema.safeParse({ ...valid, phone: "+33 (0)1 23 45 67 89" }).success).toBe(true);
    expect(firstError(contactSchema.safeParse({ ...valid, phone: "call me" }), "phone")).toBe("phone");
  });
});

describe("business inquiry", () => {
  const valid = { type: "wholesale", fullName: "Jean Paul", email: "jp@example.com", message: "We need 500 bags for retail.", consent: true, ...spam };

  it("accepts a wholesale inquiry", () => {
    expect(inquirySchema.safeParse(valid).success).toBe(true);
  });

  it("requires a phone number when WhatsApp or phone is the preferred channel", () => {
    expect(firstError(inquirySchema.safeParse({ ...valid, preferredContact: "whatsapp" }), "phone")).toBe("required");
    expect(inquirySchema.safeParse({ ...valid, preferredContact: "whatsapp", phone: "+250788123456" }).success).toBe(true);
  });

  it("requires at least one product for quotation requests", () => {
    expect(firstError(inquirySchema.safeParse({ ...valid, type: "quotation" }), "items")).toBe("itemsRequired");
    const ok = inquirySchema.safeParse({ ...valid, type: "quotation", items: [{ productId: PRODUCT, quantity: "20" }] });
    expect(ok.success).toBe(true);
    expect(ok.data?.items?.[0].quantity).toBe(20);
  });

  it("requires a message except for cart check-outs", () => {
    expect(firstError(inquirySchema.safeParse({ ...valid, message: "" }), "message")).toBe("required");
    expect(firstError(inquirySchema.safeParse({ ...valid, message: "Hi" }), "message")).toBe("tooShort:10");
    const order = inquirySchema.safeParse({ ...valid, type: "quotation", message: "", items: [{ productId: PRODUCT }] });
    expect(order.success).toBe(true);
    expect(order.data?.message).toBe("");
  });

  it("rejects unknown inquiry types and invalid quantities", () => {
    expect(inquirySchema.safeParse({ ...valid, type: "checkout" }).success).toBe(false);
    expect(inquirySchema.safeParse({ ...valid, type: "quotation", items: [{ productId: PRODUCT, quantity: 0 }] }).success).toBe(false);
    expect(inquirySchema.safeParse({ ...valid, type: "quotation", items: [{ productId: "not-an-id" }] }).success).toBe(false);
  });
});

describe("factory visit", () => {
  const date = earliestVisitDate();
  const valid = { fullName: "School trip", email: "teacher@school.rw", phone: "+250788000111", preferredDate: date, visitorCount: 25, purpose: "Students learning about textiles.", consent: true, ...spam };

  it("accepts a visit at the earliest bookable date", () => {
    expect(tourSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects dates sooner than the lead time", () => {
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Kigali" }).format(new Date());
    expect(firstError(tourSchema.safeParse({ ...valid, preferredDate: today }), "preferredDate")).toBe("dateFuture");
  });

  it("rejects an alternative date equal to the preferred one", () => {
    expect(firstError(tourSchema.safeParse({ ...valid, alternativeDate: date }), "alternativeDate")).toBe("dateDifferent");
  });

  it("limits group size", () => {
    expect(firstError(tourSchema.safeParse({ ...valid, visitorCount: 0 }), "visitorCount")).toBe("min:1");
    expect(firstError(tourSchema.safeParse({ ...valid, visitorCount: 500 }), "visitorCount")).toBe("max:200");
  });

  it("computes the earliest date in Kigali time", () => {
    // 23:30 UTC on 31 Dec is already 1 Jan in Kigali (UTC+2): earliest is 3 Jan.
    expect(earliestVisitDate(new Date("2026-12-31T23:30:00Z"))).toBe("2027-01-03");
    expect(earliestVisitDate(new Date("2026-12-31T21:30:00Z"))).toBe("2027-01-02");
  });
});

describe("job application", () => {
  const JOB = "40000000-0000-0000-0000-000000000001";
  const cv = { kind: "cv", name: "cv.pdf", type: "application/pdf", size: 120_000 };

  it("requires exactly one CV", () => {
    expect(applicationPrepareSchema.safeParse({ jobId: JOB, files: [cv], locale: "en" }).success).toBe(true);
    expect(applicationPrepareSchema.safeParse({ jobId: JOB, files: [{ ...cv, kind: "certificate" }], locale: "en" }).success).toBe(false);
    expect(applicationPrepareSchema.safeParse({ jobId: JOB, files: [cv, cv], locale: "en" }).success).toBe(false);
  });

  it("only accepts PDF or Word documents up to 10 MB", () => {
    expect(applicationPrepareSchema.safeParse({ jobId: JOB, files: [{ ...cv, type: "image/png" }], locale: "en" }).success).toBe(false);
    expect(applicationPrepareSchema.safeParse({ jobId: JOB, files: [{ ...cv, size: 11 * 1024 * 1024 }], locale: "en" }).success).toBe(false);
  });

  it("limits supporting documents", () => {
    const extra = { ...cv, kind: "certificate" };
    expect(applicationPrepareSchema.safeParse({ jobId: JOB, files: [cv, extra, extra, extra], locale: "en" }).success).toBe(true);
    expect(applicationPrepareSchema.safeParse({ jobId: JOB, files: [cv, extra, extra, extra, extra], locale: "en" }).success).toBe(false);
  });

  it("requires https profile links", () => {
    const base = { jobId: JOB, fullName: "Applicant", email: "a@example.com", phone: "+250788000000", consent: true, ...spam };
    expect(applicationFieldsSchema.safeParse({ ...base, linkedinUrl: "https://linkedin.com/in/x" }).success).toBe(true);
    expect(applicationFieldsSchema.safeParse({ ...base, linkedinUrl: "javascript:alert(1)" }).success).toBe(false);
  });
});

describe("parseValidationMessage", () => {
  it("splits keys and ICU values", () => {
    expect(parseValidationMessage("tooShort:10")).toEqual({ key: "tooShort", values: { min: 10 } });
    expect(parseValidationMessage("max:200")).toEqual({ key: "max", values: { max: 200 } });
    expect(parseValidationMessage("email")).toEqual({ key: "email", values: {} });
    expect(parseValidationMessage(undefined)).toBeNull();
  });
});
