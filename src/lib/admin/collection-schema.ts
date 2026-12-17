import { z } from "zod";
import { ICON_NAMES } from "@/components/ui/icon";
import type { CollectionConfig, FieldConfig } from "./collections";

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const DATETIME_LOCAL = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

type Value = string | number | boolean | null | string[];

/** Validates one submitted value against its field config. Returns the DB value or an error message. */
export function coerceField(field: FieldConfig, raw: FormDataEntryValue | null): { value: Value } | { error: string } {
  if (field.type === "checkbox") return { value: raw === "on" || raw === "true" };
  if (field.type === "list") {
    const items = [
      ...new Set(
        (typeof raw === "string" ? raw : "")
          .split(/\r?\n/)
          .map((item) => item.trim())
          .filter(Boolean),
      ),
    ];
    if (field.required && !items.length) return { error: "Add at least one entry." };
    if (field.maxItems && items.length > field.maxItems) return { error: `Add at most ${field.maxItems} entries.` };
    const tooLong = field.max ? items.find((item) => item.length > field.max!) : undefined;
    if (tooLong) return { error: `Each entry can be at most ${field.max} characters ("${tooLong.slice(0, 20)}…").` };
    return { value: items };
  }
  const text = typeof raw === "string" ? raw.trim() : "";
  if (!text) return field.required ? { error: "This field is required." } : { value: null };

  switch (field.type) {
    case "text":
    case "textarea":
    case "markdown": {
      if (field.max && text.length > field.max) return { error: `Use at most ${field.max} characters.` };
      if (field.min && text.length < field.min) return { error: `Use at least ${field.min} characters.` };
      if (field.name === "sku" && !/^[A-Za-z0-9][A-Za-z0-9-]{0,39}$/.test(text)) return { error: "Use letters, numbers and hyphens only." };
      if (field.name === "currency") return /^[A-Za-z]{3}$/.test(text) ? { value: text.toUpperCase() } : { error: "Use a 3-letter currency code." };
      return { value: text };
    }
    case "slug":
      if (field.max && text.length > field.max) return { error: `Use at most ${field.max} characters.` };
      return SLUG.test(text) ? { value: text } : { error: "Use lowercase letters, numbers and single hyphens (e.g. woven-fabric)." };
    case "url":
      return /^https?:\/\/[^\s]+$/.test(text) && text.length <= 500 ? { value: text } : { error: "Enter a full URL starting with https://" };
    case "href":
      return /^(\/[^\s]*|https?:\/\/[^\s]+|mailto:[^\s]+|tel:[^\s]+)$/.test(text) && text.length <= 500
        ? { value: text }
        : { error: "Use a path such as /about, a full https:// URL, mailto: or tel:." };
    case "integer":
    case "number": {
      const number = Number(text.replace(",", "."));
      if (!Number.isFinite(number)) return { error: "Enter a number." };
      if (field.type === "integer" && !Number.isInteger(number)) return { error: "Enter a whole number." };
      if (field.min !== undefined && number < field.min) return { error: `The minimum is ${field.min}.` };
      if (field.max !== undefined && number > field.max) return { error: `The maximum is ${field.max}.` };
      return { value: number };
    }
    case "select":
      return field.options?.some((option) => option.value === text) ? { value: text } : { error: "Choose one of the options." };
    case "relation":
      return z.guid().safeParse(text).success ? { value: text } : { error: "Choose one of the options." };
    case "date":
      return DATE.test(text) && !Number.isNaN(Date.parse(text)) ? { value: text } : { error: "Enter a valid date." };
    case "datetime":
      // <input type="datetime-local"> values are Kigali time (UTC+2).
      return DATETIME_LOCAL.test(text) ? { value: new Date(`${text}:00+02:00`).toISOString() } : { error: "Enter a valid date and time." };
    case "image": {
      const bucket = field.bucket ?? "media";
      return text.startsWith(`${bucket}/`) && /^[a-z-]+\/[A-Za-z0-9/_.-]+$/.test(text) && !text.includes("..")
        ? { value: text }
        : { error: "Upload the image again." };
    }
    case "icon":
      return ICON_NAMES.includes(text) ? { value: text } : { error: "Choose an icon from the list." };
  }
}

export interface ParsedSubmission {
  base: Record<string, Value>;
  translations: Record<string, Record<string, Value> | null>;
  fieldErrors: Record<string, string>;
}

/**
 * Parses a collection form. Base fields are named "f.<field>", translations
 * "t.<locale>.<field>". A translation for a non-default language that is left
 * completely empty is returned as null (meaning: remove it).
 */
export function parseSubmission(
  collection: CollectionConfig,
  formData: FormData,
  options: { isNew: boolean; locales: string[]; defaultLocale: string; allowedField: (field: FieldConfig) => boolean },
): ParsedSubmission {
  const base: Record<string, Value> = {};
  const fieldErrors: Record<string, string> = {};
  for (const field of collection.fields) {
    if (!options.allowedField(field)) continue;
    if (field.readOnlyOnEdit && !options.isNew) continue;
    const result = coerceField(field, formData.get(`f.${field.name}`));
    if ("error" in result) fieldErrors[`f.${field.name}`] = result.error;
    else base[field.name] = result.value;
  }

  const translations: Record<string, Record<string, Value> | null> = {};
  for (const locale of options.locales) {
    const present = collection.translatedFields.some((field) => {
      const raw = formData.get(`t.${locale}.${field.name}`);
      return typeof raw === "string" && raw.trim() !== "";
    });
    if (!present && locale !== options.defaultLocale) {
      translations[locale] = null;
      continue;
    }
    const row: Record<string, Value> = {};
    for (const field of collection.translatedFields) {
      const result = coerceField(field, formData.get(`t.${locale}.${field.name}`));
      if ("error" in result) fieldErrors[`t.${locale}.${field.name}`] = result.error;
      else row[field.name] = result.value;
    }
    translations[locale] = row;
  }

  // Cross-field rules that mirror database constraints, with friendlier messages.
  if (collection.key === "products" && base.price_type && base.price_type !== "on_request" && base.price === null) {
    fieldErrors["f.price"] = "Enter a price, or choose \"Price on request\".";
  }
  for (const flag of ["is_verified", "consent_confirmed"] as const) {
    if (base.is_published === true && flag in base && base[flag] === false) {
      fieldErrors["f.is_published"] =
        flag === "is_verified" ? "Only verified records can be published. Ask an administrator to verify it first." : "Confirm written consent before publishing.";
    }
  }
  return { base, translations, fieldErrors };
}
