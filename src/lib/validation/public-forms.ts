import { z } from "zod";

/**
 * Validation schemas shared by the browser (React Hook Form) and the server
 * (Server Actions). Error messages are dictionary keys under `validation.*`,
 * optionally followed by ":<number>" (e.g. "tooShort:10"), so they are
 * rendered in the visitor's language.
 */

export const PHONE_PATTERN = /^\+?[0-9 ()-]{7,20}$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const trimmed = (min: number, max: number) =>
  z
    .string({ error: "required" })
    .trim()
    .min(1, { error: "required" })
    .min(min, { error: `tooShort:${min}` })
    .max(max, { error: `tooLong:${max}` });

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, { error: `tooLong:${max}` })
    .optional()
    .transform((value) => (value ? value : undefined));

export const emailField = z
  .string({ error: "required" })
  .trim()
  .min(1, { error: "required" })
  .max(254, { error: "tooLong:254" })
  .pipe(z.email({ error: "email" }))
  .transform((value) => value.toLowerCase());

export const phoneField = z
  .string({ error: "required" })
  .trim()
  .min(1, { error: "required" })
  .regex(PHONE_PATTERN, { error: "phone" })
  .refine((value) => value.replace(/\D/g, "").length >= 7, { error: "phone" });

const optionalPhone = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : undefined))
  .refine((value) => !value || (PHONE_PATTERN.test(value) && value.replace(/\D/g, "").length >= 7), { error: "phone" });

const optionalHttpsUrl = z
  .string()
  .trim()
  .max(300, { error: "tooLong:300" })
  .optional()
  .transform((value) => (value ? value : undefined))
  .refine((value) => !value || /^https:\/\/[^\s]+\.[^\s]+$/.test(value), { error: "url" });

const consentField = z.boolean().refine((value) => value === true, { error: "consent" });

/** Anti-spam fields present on every public form. */
export const antiSpamFields = {
  /** Honeypot: hidden from humans, must stay empty. */
  website: z.string().max(0).optional().or(z.literal("")),
  /** Epoch milliseconds when the form was rendered. */
  startedAt: z.number().int().positive(),
  locale: z.string().min(2).max(5),
};

// ---------------------------------------------------------------------------
// Contact
// ---------------------------------------------------------------------------
export const contactSchema = z.object({
  fullName: trimmed(2, 120),
  email: emailField,
  phone: optionalPhone,
  subject: trimmed(2, 200),
  message: trimmed(10, 5000),
  consent: consentField,
  ...antiSpamFields,
});
export type ContactInput = z.input<typeof contactSchema>;

// ---------------------------------------------------------------------------
// Newsletter
// ---------------------------------------------------------------------------
export const newsletterSchema = z.object({
  email: emailField,
  sourcePath: z.string().max(300).optional(),
  ...antiSpamFields,
});
export type NewsletterInput = z.input<typeof newsletterSchema>;

// ---------------------------------------------------------------------------
// Business inquiries & quotations
// ---------------------------------------------------------------------------
export const INQUIRY_TYPES = [
  "product",
  "quotation",
  "wholesale",
  "bulk_order",
  "custom_product",
  "fabric_supply",
  "partnership",
  "general",
] as const;
export const BUSINESS_INQUIRY_TYPES = [
  "wholesale",
  "bulk_order",
  "custom_product",
  "fabric_supply",
  "partnership",
  "general",
] as const;
export const CONTACT_CHANNELS = ["email", "phone", "whatsapp"] as const;

export const inquiryItemSchema = z.object({
  productId: z.guid(),
  quantity: z.coerce.number({ error: "number" }).int({ error: "number" }).min(1, { error: "min:1" }).max(1_000_000, { error: "max:1000000" }).optional(),
  notes: optionalText(1000),
});

export const inquirySchema = z
  .object({
    type: z.enum(INQUIRY_TYPES, { error: "required" }),
    fullName: trimmed(2, 120),
    companyName: optionalText(160),
    jobTitle: optionalText(120),
    email: emailField,
    phone: optionalPhone,
    country: optionalText(80),
    city: optionalText(80),
    // Required (10+ characters) except for cart check-outs, where the products already say what is wanted.
    message: z.string().trim().max(5000, { error: "tooLong:5000" }).default(""),
    quantityEstimate: optionalText(120),
    budgetRange: optionalText(120),
    timeline: optionalText(120),
    preferredContact: z.enum(CONTACT_CHANNELS).default("email"),
    productId: z.guid().optional(),
    sourcePath: z.string().max(300).optional(),
    items: z.array(inquiryItemSchema).max(50).optional(),
    consent: consentField,
    ...antiSpamFields,
  })
  .superRefine((value, ctx) => {
    if ((value.preferredContact === "phone" || value.preferredContact === "whatsapp") && !value.phone) {
      ctx.addIssue({ code: "custom", path: ["phone"], message: "required" });
    }
    if (value.type === "quotation" && !value.items?.length) {
      ctx.addIssue({ code: "custom", path: ["items"], message: "itemsRequired" });
    }
    if (value.type !== "quotation") {
      if (!value.message) ctx.addIssue({ code: "custom", path: ["message"], message: "required" });
      else if (value.message.length < 10) ctx.addIssue({ code: "custom", path: ["message"], message: "tooShort:10" });
    }
  });
export type InquiryInput = z.input<typeof inquirySchema>;
export type InquiryData = z.output<typeof inquirySchema>;

// ---------------------------------------------------------------------------
// Factory visits
// ---------------------------------------------------------------------------
export const VISITOR_TYPES = ["individual", "school", "business", "government", "ngo", "media", "other"] as const;
export const VISIT_TIMES = ["morning", "afternoon", "flexible"] as const;
export const MIN_VISIT_LEAD_DAYS = 2;

/** Earliest bookable date (YYYY-MM-DD) in Kigali time. */
export function earliestVisitDate(now = new Date()): string {
  const kigali = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Kigali" }).format(now);
  const date = new Date(`${kigali}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + MIN_VISIT_LEAD_DAYS);
  return date.toISOString().slice(0, 10);
}

const visitDate = z
  .string({ error: "required" })
  .trim()
  .min(1, { error: "required" })
  .regex(ISO_DATE, { error: "dateInvalid" })
  .refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)), { error: "dateInvalid" })
  .refine((value) => value >= earliestVisitDate(), { error: "dateFuture" });

export const tourSchema = z
  .object({
    fullName: trimmed(2, 120),
    organization: optionalText(160),
    visitorType: z.enum(VISITOR_TYPES).default("individual"),
    email: emailField,
    phone: phoneField,
    preferredDate: visitDate,
    alternativeDate: z
      .string()
      .trim()
      .optional()
      .transform((value) => (value ? value : undefined))
      .refine((value) => !value || (ISO_DATE.test(value) && value >= earliestVisitDate()), { error: "dateFuture" }),
    preferredTime: z.enum(VISIT_TIMES).default("flexible"),
    visitorCount: z.coerce.number({ error: "number" }).int({ error: "number" }).min(1, { error: "min:1" }).max(200, { error: "max:200" }),
    purpose: trimmed(10, 2000),
    specialRequirements: optionalText(1000),
    consent: consentField,
    ...antiSpamFields,
  })
  .superRefine((value, ctx) => {
    if (value.alternativeDate && value.alternativeDate === value.preferredDate) {
      ctx.addIssue({ code: "custom", path: ["alternativeDate"], message: "dateDifferent" });
    }
  });
export type TourInput = z.input<typeof tourSchema>;

// ---------------------------------------------------------------------------
// Job applications
// ---------------------------------------------------------------------------
export const APPLICATION_MIME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
] as const;
export const APPLICATION_MAX_FILE_BYTES = 10 * 1024 * 1024;
export const APPLICATION_MAX_SUPPORTING_FILES = 3;

export const applicationFileMetaSchema = z.object({
  kind: z.enum(["cv", "certificate", "other"]),
  name: z.string().min(1).max(255),
  type: z.enum(APPLICATION_MIME_TYPES, { error: "fileType" }),
  size: z.number().int().positive().max(APPLICATION_MAX_FILE_BYTES, { error: "fileSize" }),
});
export type ApplicationFileMeta = z.infer<typeof applicationFileMetaSchema>;

export const applicationFieldsSchema = z.object({
  jobId: z.guid(),
  fullName: trimmed(2, 120),
  email: emailField,
  phone: phoneField,
  location: optionalText(120),
  linkedinUrl: optionalHttpsUrl,
  portfolioUrl: optionalHttpsUrl,
  coverLetter: optionalText(8000),
  consent: consentField,
  ...antiSpamFields,
});
export type ApplicationFieldsInput = z.input<typeof applicationFieldsSchema>;

export const applicationPrepareSchema = z.object({
  jobId: z.guid(),
  files: z
    .array(applicationFileMetaSchema)
    .min(1, { error: "fileRequired" })
    .max(1 + APPLICATION_MAX_SUPPORTING_FILES, { error: `fileCount:${1 + APPLICATION_MAX_SUPPORTING_FILES}` })
    .refine((files) => files.filter((file) => file.kind === "cv").length === 1, { error: "fileRequired" }),
  locale: z.string().min(2).max(5),
});

export const applicationSubmitSchema = applicationFieldsSchema.extend({
  uploadId: z.guid(),
  uploadToken: z.string().min(20).max(200),
  files: z
    .array(applicationFileMetaSchema.extend({ path: z.string().min(1).max(400) }))
    .min(1)
    .max(1 + APPLICATION_MAX_SUPPORTING_FILES),
});

/** Splits "tooShort:10" into a dictionary key and ICU values. */
export function parseValidationMessage(message: string | undefined): { key: string; values: Record<string, number> } | null {
  if (!message) return null;
  const [key, raw] = message.split(":");
  if (!raw) return { key, values: {} };
  const number = Number(raw);
  const param = key === "tooShort" || key === "min" ? "min" : "max";
  return { key, values: { [param]: number } };
}
