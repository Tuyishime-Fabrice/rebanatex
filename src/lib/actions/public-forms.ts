"use server";

import { randomUUID } from "node:crypto";
import { after } from "next/server";
import { z } from "zod";
import { isLocale, defaultLocale } from "@/i18n/config";
import { getServiceClient, isServiceClientConfigured } from "@/lib/supabase/admin";
import { getRequestMeta, signToken, verifyToken } from "@/lib/services/request-meta";
import { checkSubmission } from "@/lib/services/spam";
import { getNotificationRecipients, renderNotification, sendEmail } from "@/lib/services/email";
import {
  applicationPrepareSchema,
  applicationSubmitSchema,
  contactSchema,
  inquirySchema,
  newsletterSchema,
  tourSchema,
  type ApplicationFileMeta,
} from "@/lib/validation/public-forms";

export type FormErrorCode =
  | "validation"
  | "rateLimited"
  | "spam"
  | "unavailable"
  | "generic"
  | "jobClosed"
  | "duplicateApplication"
  | "upload";

export type FormResult<T extends object = object> =
  | ({ ok: true } & T)
  | { ok: false; error: FormErrorCode; fieldErrors?: Record<string, string> };

function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (key && !result[key]) result[key] = issue.message;
  }
  return result;
}

function normalizeLocale(locale: string): string {
  return isLocale(locale) ? locale : defaultLocale;
}

type GuardResult = { error: "unavailable" | "spam" | "rateLimited" } | { meta: Awaited<ReturnType<typeof getRequestMeta>> };

async function guard(form: string, data: { website?: string; startedAt: number }, limit: { max: number; window: number }): Promise<GuardResult> {
  if (!isServiceClientConfigured()) return { error: "unavailable" };
  const meta = await getRequestMeta();
  const verdict = await checkSubmission({
    form,
    website: data.website,
    startedAt: data.startedAt,
    ipHash: meta.ipHash,
    maxPerWindow: limit.max,
    windowSeconds: limit.window,
  });
  if (verdict !== "ok") return { error: verdict };
  return { meta };
}

function notifyStaff(subject: string, rows: [string, string | null | undefined][], adminPath: string, replyTo?: string) {
  after(async () => {
    const recipients = await getNotificationRecipients();
    const { text, html } = renderNotification(subject, rows, adminPath);
    await sendEmail({ to: recipients, subject, text, html, replyTo });
  });
}

function acknowledge(to: string, subject: string, body: string) {
  after(async () => {
    await sendEmail({ to: [to], subject, text: body });
  });
}

// ---------------------------------------------------------------------------
// General contact message
// ---------------------------------------------------------------------------
export async function submitContactMessage(input: unknown): Promise<FormResult> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "validation", fieldErrors: fieldErrors(parsed.error) };
  const data = parsed.data;

  const guarded = await guard("contact", data, { max: 5, window: 600 });
  if ("error" in guarded) return { ok: false, error: guarded.error };

  const id = randomUUID();
  const { error } = await getServiceClient().from("contact_messages").insert({
    id,
    full_name: data.fullName,
    email: data.email,
    phone: data.phone ?? null,
    subject: data.subject,
    message: data.message,
    consent_given: data.consent,
    locale: normalizeLocale(data.locale),
    ip_hash: guarded.meta.ipHash,
    user_agent: guarded.meta.userAgent,
  });
  if (error) {
    console.error("[contact] insert failed", error.message);
    return { ok: false, error: "generic" };
  }

  notifyStaff(
    `New contact message: ${data.subject}`,
    [["Name", data.fullName], ["Email", data.email], ["Phone", data.phone], ["Subject", data.subject], ["Message", data.message]],
    `/admin/messages/${id}`,
    data.email,
  );
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Newsletter sign-up
// ---------------------------------------------------------------------------
/**
 * Stores a newsletter sign-up. The response is the same whether or not the
 * address was already subscribed, so the form cannot be used to find out
 * who is on the list. Re-subscribing clears an earlier unsubscribe.
 */
export async function subscribeNewsletter(input: unknown): Promise<FormResult> {
  const parsed = newsletterSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "validation", fieldErrors: fieldErrors(parsed.error) };
  const data = parsed.data;

  const guarded = await guard("newsletter", data, { max: 5, window: 3600 });
  if ("error" in guarded) return { ok: false, error: guarded.error };

  const { error } = await getServiceClient()
    .from("newsletter_subscribers")
    .upsert(
      {
        email: data.email,
        locale: normalizeLocale(data.locale),
        consent_given: true,
        source_path: data.sourcePath?.startsWith("/") ? data.sourcePath : null,
        ip_hash: guarded.meta.ipHash,
        unsubscribed_at: null,
      },
      { onConflict: "email" },
    );
  if (error) {
    console.error("[newsletter] insert failed", error.message);
    return { ok: false, error: "generic" };
  }
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Business inquiries, product inquiries and quotation requests
// ---------------------------------------------------------------------------
export async function submitInquiry(input: unknown): Promise<FormResult<{ reference: string }>> {
  const parsed = inquirySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "validation", fieldErrors: fieldErrors(parsed.error) };
  const data = parsed.data;

  const guarded = await guard("inquiry", data, { max: 5, window: 600 });
  if ("error" in guarded) return { ok: false, error: guarded.error };

  const supabase = getServiceClient();
  const locale = normalizeLocale(data.locale);

  // Resolve product names server-side (never trust names sent by the browser)
  // and only accept products that are actually published.
  const productIds = Array.from(new Set([...(data.items ?? []).map((item) => item.productId), ...(data.productId ? [data.productId] : [])]));
  const names = new Map<string, string>();
  if (productIds.length) {
    const { data: products, error } = await supabase
      .from("products")
      .select("id, product_translations(locale, name)")
      .in("id", productIds)
      .eq("status", "published");
    if (error) {
      console.error("[inquiry] product lookup failed", error.message);
      return { ok: false, error: "generic" };
    }
    for (const product of products ?? []) {
      const translations = product.product_translations ?? [];
      const name = translations.find((t) => t.locale === defaultLocale)?.name ?? translations[0]?.name;
      if (name) names.set(product.id, name);
    }
  }
  const items = (data.items ?? []).filter((item) => names.has(item.productId));
  if (data.type === "quotation" && items.length === 0) {
    return { ok: false, error: "validation", fieldErrors: { items: "itemsRequired" } };
  }

  const id = randomUUID();
  const { data: inserted, error } = await supabase
    .from("inquiries")
    .insert({
      id,
      type: data.type,
      full_name: data.fullName,
      company_name: data.companyName ?? null,
      job_title: data.jobTitle ?? null,
      email: data.email,
      phone: data.phone ?? null,
      country: data.country ?? null,
      city: data.city ?? null,
      // Cart check-outs may leave the message empty; the database keeps at least 10 characters.
      message:
        data.type === "quotation" && data.message.length < 10
          ? `Order request from the website cart.${data.message ? ` ${data.message}` : ""}`
          : data.message,
      quantity_estimate: data.quantityEstimate ?? null,
      budget_range: data.budgetRange ?? null,
      timeline: data.timeline ?? null,
      preferred_contact: data.preferredContact,
      product_id: data.productId && names.has(data.productId) ? data.productId : null,
      locale,
      source_path: data.sourcePath ?? null,
      consent_given: data.consent,
      ip_hash: guarded.meta.ipHash,
      user_agent: guarded.meta.userAgent,
    })
    .select("reference")
    .single();
  if (error || !inserted) {
    console.error("[inquiry] insert failed", error?.message);
    return { ok: false, error: "generic" };
  }

  if (items.length) {
    const { error: itemsError } = await supabase.from("inquiry_items").insert(
      items.map((item) => ({
        inquiry_id: id,
        product_id: item.productId,
        product_name_snapshot: names.get(item.productId)!,
        quantity: item.quantity ?? null,
        notes: item.notes ?? null,
      })),
    );
    if (itemsError) {
      // Keep the data consistent: an inquiry without its requested items is
      // misleading, so remove it and report the failure to the visitor.
      console.error("[inquiry] items insert failed", itemsError.message);
      await supabase.from("inquiries").delete().eq("id", id);
      return { ok: false, error: "generic" };
    }
  }

  // "quotation" inquiries come from the cart's Check out: an order request, not a payment.
  const isOrder = data.type === "quotation";
  const itemLines = items.map((item) => `${names.get(item.productId)}${item.quantity ? ` × ${item.quantity}` : ""}`);
  notifyStaff(
    isOrder ? `New order request ${inserted.reference}` : `New ${data.type.replace("_", " ")} inquiry ${inserted.reference}`,
    [
      ["Reference", inserted.reference],
      ["Type", data.type],
      ["Name", data.fullName],
      ["Company", data.companyName],
      ["Email", data.email],
      ["Phone", data.phone],
      ["Country", data.country],
      ["Quantity", data.quantityEstimate],
      ["Timeline", data.timeline],
      ["Products", itemLines.join(", ") || null],
      ["Message", data.message],
    ],
    `/admin/inquiries/${id}`,
    data.email,
  );
  acknowledge(
    data.email,
    isOrder ? `RE-BANATEX: we received your order request (${inserted.reference})` : `RE-BANATEX: we received your inquiry (${inserted.reference})`,
    isOrder
      ? `Dear ${data.fullName},\n\nThank you for your order request (reference ${inserted.reference}).${itemLines.length ? `\n\nYou asked for:\n${itemLines.map((line) => `- ${line}`).join("\n")}` : ""}\n\nNo payment has been taken. Our team will contact you to confirm the price, availability and delivery.\n\nRE-BANATEX`
      : `Dear ${data.fullName},\n\nThank you for contacting RE-BANATEX. We have received your inquiry (reference ${inserted.reference}) and our team will get back to you.\n\nRE-BANATEX`,
  );
  return { ok: true, reference: inserted.reference };
}

// ---------------------------------------------------------------------------
// Factory visit requests (always pending until staff approve)
// ---------------------------------------------------------------------------
export async function submitTourRequest(input: unknown): Promise<FormResult<{ reference: string }>> {
  const parsed = tourSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "validation", fieldErrors: fieldErrors(parsed.error) };
  const data = parsed.data;

  const guarded = await guard("tour", data, { max: 3, window: 900 });
  if ("error" in guarded) return { ok: false, error: guarded.error };

  const id = randomUUID();
  const { data: inserted, error } = await getServiceClient()
    .from("tour_requests")
    .insert({
      id,
      full_name: data.fullName,
      organization: data.organization ?? null,
      visitor_type: data.visitorType,
      email: data.email,
      phone: data.phone,
      preferred_date: data.preferredDate,
      alternative_date: data.alternativeDate ?? null,
      preferred_time: data.preferredTime,
      visitor_count: data.visitorCount,
      purpose: data.purpose,
      special_requirements: data.specialRequirements ?? null,
      status: "pending",
      locale: normalizeLocale(data.locale),
      consent_given: data.consent,
      ip_hash: guarded.meta.ipHash,
      user_agent: guarded.meta.userAgent,
    })
    .select("reference")
    .single();
  if (error || !inserted) {
    console.error("[tour] insert failed", error?.message);
    return { ok: false, error: "generic" };
  }

  notifyStaff(
    `New visit request ${inserted.reference} for ${data.preferredDate}`,
    [
      ["Reference", inserted.reference],
      ["Name", data.fullName],
      ["Organisation", data.organization],
      ["Visitor type", data.visitorType],
      ["Email", data.email],
      ["Phone", data.phone],
      ["Preferred date", `${data.preferredDate} (${data.preferredTime})`],
      ["Alternative date", data.alternativeDate],
      ["Visitors", String(data.visitorCount)],
      ["Purpose", data.purpose],
      ["Requirements", data.specialRequirements],
    ],
    `/admin/tours/${id}`,
    data.email,
  );
  acknowledge(
    data.email,
    `RE-BANATEX: visit request received (${inserted.reference})`,
    `Dear ${data.fullName},\n\nWe have received your request to visit RE-BANATEX on ${data.preferredDate} (reference ${inserted.reference}).\nPlease note that the visit is not confirmed yet: our team will contact you to confirm the date and time.\n\nRE-BANATEX`,
  );
  return { ok: true, reference: inserted.reference };
}

// ---------------------------------------------------------------------------
// Job applications — two steps so documents go straight to private storage:
//   1. prepareApplicationUpload: validates the job and file metadata, returns
//      signed one-time upload URLs scoped to a random upload folder.
//   2. submitApplication: verifies the uploaded objects, then stores the
//      application and links the files.
// ---------------------------------------------------------------------------
const EXTENSIONS: Record<ApplicationFileMeta["type"], string> = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
};

async function jobIsAccepting(jobId: string): Promise<boolean> {
  const { data, error } = await getServiceClient().rpc("job_is_accepting", { p_job_id: jobId });
  if (error) {
    console.error("[application] job check failed", error.message);
    return false;
  }
  return data === true;
}

export async function prepareApplicationUpload(
  input: unknown,
): Promise<FormResult<{ uploadId: string; uploadToken: string; uploads: { path: string; token: string; index: number }[] }>> {
  const parsed = applicationPrepareSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "validation", fieldErrors: fieldErrors(parsed.error) };
  if (!isServiceClientConfigured()) return { ok: false, error: "unavailable" };

  const { ipHash } = await getRequestMeta();
  const { error: limitError, data: allowed } = await getServiceClient().rpc("consume_rate_limit", {
    p_key: `application-upload:${ipHash}`,
    p_max: 10,
    p_window_seconds: 3600,
  });
  if (!limitError && allowed === false) return { ok: false, error: "rateLimited" };

  if (!(await jobIsAccepting(parsed.data.jobId))) return { ok: false, error: "jobClosed" };

  const uploadId = randomUUID();
  const storage = getServiceClient().storage.from("job-applications");
  const uploads: { path: string; token: string; index: number }[] = [];
  for (const [index, file] of parsed.data.files.entries()) {
    const path = `pending/${parsed.data.jobId}/${uploadId}/${index}-${file.kind}.${EXTENSIONS[file.type]}`;
    const { data, error } = await storage.createSignedUploadUrl(path);
    if (error || !data) {
      console.error("[application] signed upload failed", error?.message);
      return { ok: false, error: "upload" };
    }
    uploads.push({ path: data.path, token: data.token, index });
  }
  return { ok: true, uploadId, uploadToken: signToken(`${parsed.data.jobId}:${uploadId}`), uploads };
}

export async function submitApplication(input: unknown): Promise<FormResult<{ reference: string }>> {
  const parsed = applicationSubmitSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "validation", fieldErrors: fieldErrors(parsed.error) };
  const data = parsed.data;

  if (!verifyToken(`${data.jobId}:${data.uploadId}`, data.uploadToken)) return { ok: false, error: "spam" };

  const guarded = await guard("application", data, { max: 5, window: 3600 });
  if ("error" in guarded) return { ok: false, error: guarded.error };
  if (!(await jobIsAccepting(data.jobId))) return { ok: false, error: "jobClosed" };

  const supabase = getServiceClient();
  const folder = `pending/${data.jobId}/${data.uploadId}`;
  const { data: objects, error: listError } = await supabase.storage.from("job-applications").list(folder, { limit: 10 });
  if (listError) {
    console.error("[application] list failed", listError.message);
    return { ok: false, error: "generic" };
  }

  // Every declared file must exist in this upload's folder, with the declared
  // type and an acceptable size as recorded by storage (not by the browser).
  const files: { kind: string; path: string; name: string; type: string; size: number }[] = [];
  for (const file of data.files) {
    if (!file.path.startsWith(`${folder}/`)) return { ok: false, error: "upload" };
    const objectName = file.path.slice(folder.length + 1);
    const stored = objects?.find((object) => object.name === objectName);
    const size = Number(stored?.metadata?.size ?? 0);
    const mime = String(stored?.metadata?.mimetype ?? "");
    if (!stored || size <= 0 || size > 10 * 1024 * 1024 || mime !== file.type) {
      return { ok: false, error: "upload" };
    }
    files.push({ kind: file.kind, path: file.path, name: file.name, type: mime, size });
  }
  if (files.filter((file) => file.kind === "cv").length !== 1) {
    return { ok: false, error: "validation", fieldErrors: { cv: "fileRequired" } };
  }

  const id = randomUUID();
  const { data: inserted, error } = await supabase
    .from("job_applications")
    .insert({
      id,
      job_opening_id: data.jobId,
      full_name: data.fullName,
      email: data.email,
      phone: data.phone,
      location: data.location ?? null,
      linkedin_url: data.linkedinUrl ?? null,
      portfolio_url: data.portfolioUrl ?? null,
      cover_letter: data.coverLetter ?? null,
      locale: normalizeLocale(data.locale),
      consent_given: data.consent,
      ip_hash: guarded.meta.ipHash,
      user_agent: guarded.meta.userAgent,
    })
    .select("reference")
    .single();
  if (error || !inserted) {
    if (error?.code === "23505") return { ok: false, error: "duplicateApplication" };
    if (error?.code === "23514") return { ok: false, error: "jobClosed" };
    console.error("[application] insert failed", error?.message);
    return { ok: false, error: "generic" };
  }

  // Move documents out of the pending area into the application's folder.
  const storage = supabase.storage.from("job-applications");
  const finalFiles: typeof files = [];
  for (const [index, file] of files.entries()) {
    const extension = file.path.split(".").pop();
    const target = `applications/${id}/${index}-${file.kind}.${extension}`;
    const { error: moveError } = await storage.move(file.path, target);
    if (moveError) {
      console.error("[application] move failed", moveError.message);
      await supabase.from("job_applications").delete().eq("id", id);
      return { ok: false, error: "upload" };
    }
    finalFiles.push({ ...file, path: target });
  }

  const { error: filesError } = await supabase.from("job_application_files").insert(
    finalFiles.map((file) => ({
      application_id: id,
      kind: file.kind,
      storage_path: file.path,
      original_name: file.name.slice(0, 255),
      mime_type: file.type,
      size_bytes: file.size,
    })),
  );
  if (filesError) {
    console.error("[application] files insert failed", filesError.message);
    await supabase.from("job_applications").delete().eq("id", id);
    await storage.remove(finalFiles.map((file) => file.path));
    return { ok: false, error: "generic" };
  }

  const { data: job } = await supabase
    .from("job_openings")
    .select("slug, job_opening_translations(locale, title)")
    .eq("id", data.jobId)
    .maybeSingle();
  const jobTitle = job?.job_opening_translations?.find((t) => t.locale === defaultLocale)?.title ?? job?.slug ?? "a role";

  notifyStaff(
    `New application ${inserted.reference}: ${jobTitle}`,
    [["Reference", inserted.reference], ["Role", jobTitle], ["Name", data.fullName], ["Email", data.email], ["Phone", data.phone], ["Documents", String(finalFiles.length)]],
    `/admin/applications/${id}`,
  );
  acknowledge(
    data.email,
    `RE-BANATEX: application received (${inserted.reference})`,
    `Dear ${data.fullName},\n\nThank you for applying for ${jobTitle} at RE-BANATEX. We have received your application (reference ${inserted.reference}). We will contact shortlisted candidates.\n\nRE-BANATEX`,
  );
  return { ok: true, reference: inserted.reference };
}
