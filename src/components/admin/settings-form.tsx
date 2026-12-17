"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/form-controls";
import { saveSiteSettings } from "@/lib/actions/admin/settings";
import { ImageUploadField } from "./image-upload";
import { Panel } from "./ui";
import type { FormLanguage } from "./collection-form";
import { cn } from "@/lib/utils";

type Values = Record<string, string>;
type TranslationValues = Record<string, Record<string, string>>;

interface TextFieldDef {
  name: string;
  label: string;
  hint?: string;
  type?: "text" | "email" | "tel" | "url" | "textarea";
  required?: boolean;
  placeholder?: string;
}

const GROUPS: { title: string; fields: TextFieldDef[] }[] = [
  {
    title: "Company",
    fields: [
      { name: "company_name", label: "Company name", required: true },
      { name: "legal_name", label: "Registered legal name", hint: "Shown in the footer and structured data." },
    ],
  },
  {
    title: "Announcement bar",
    fields: [
      { name: "announcement_href", label: "Announcement link", type: "url", hint: "Where the link in the bar at the top of every page goes, e.g. /products. The text is set per language below; leave the text empty to hide the bar." },
    ],
  },
  {
    title: "Contact channels",
    fields: [
      { name: "contact_email", label: "General email", type: "email" },
      { name: "sales_email", label: "Sales email", type: "email" },
      { name: "careers_email", label: "Careers email", type: "email" },
      { name: "phone", label: "Phone", type: "tel", placeholder: "+250 7xx xxx xxx" },
      { name: "whatsapp_number", label: "WhatsApp number", type: "tel", hint: "International format. Powers the WhatsApp buttons; leave empty to hide them.", placeholder: "+2507xxxxxxxx" },
    ],
  },
  {
    title: "Location",
    fields: [
      { name: "street_address", label: "Street address" },
      { name: "city", label: "City" },
      { name: "country", label: "Country" },
      { name: "latitude", label: "Latitude", hint: "Used for search engines (LocalBusiness data)." },
      { name: "longitude", label: "Longitude" },
      { name: "map_embed_url", label: "Google Maps embed address", type: "url", hint: "Google Maps → Share → Embed a map → copy only the src=\"…\" address." },
    ],
  },
  {
    title: "Social media",
    fields: [
      { name: "facebook_url", label: "Facebook", type: "url" },
      { name: "instagram_url", label: "Instagram", type: "url" },
      { name: "linkedin_url", label: "LinkedIn", type: "url" },
      { name: "x_url", label: "X (Twitter)", type: "url" },
      { name: "youtube_url", label: "YouTube", type: "url" },
      { name: "tiktok_url", label: "TikTok", type: "url" },
    ],
  },
];

const TRANSLATED: TextFieldDef[] = [
  { name: "announcement", label: "Announcement text", hint: "Shown in the bar at the top of every page." },
  { name: "announcement_label", label: "Announcement link text", placeholder: "Shop the collection" },
  { name: "tagline", label: "Tagline", hint: "Short line used in the footer and as the default description." },
  { name: "footer_about", label: "Footer description", type: "textarea" },
  { name: "opening_hours", label: "Opening hours", type: "textarea", placeholder: "Monday–Friday, 8:00–17:00" },
  { name: "address_note", label: "Directions / address note", type: "textarea" },
  { name: "delivery_note", label: "Delivery & returns", type: "textarea", hint: "Shown on every product page and in the shop's value strip. Only describe the policy RE-BANATEX actually offers." },
];

export function SettingsForm({ base, translations, languages, emailConfigured }: { base: Values; translations: TranslationValues; languages: FormLanguage[]; emailConfigured: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [tab, setTab] = useState(languages[0]?.code ?? "en");

  const renderField = (field: TextFieldDef, name: string, defaultValue: string, lang?: string) => (
    <Field key={name} label={field.label} hint={field.hint} required={field.required} error={errors[name]} className={field.type === "textarea" ? "sm:col-span-2" : undefined}>
      {(p) =>
        field.type === "textarea" ? (
          <Textarea {...p} name={name} rows={3} defaultValue={defaultValue} placeholder={field.placeholder} lang={lang} />
        ) : (
          <Input {...p} name={name} type={field.type ?? "text"} defaultValue={defaultValue} placeholder={field.placeholder} lang={lang} />
        )
      }
    </Field>
  );

  return (
    <form method="post"
      noValidate
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(async () => {
          setFormError(null);
          const result = await saveSiteSettings(data);
          if (!result.ok) {
            setErrors(("fieldErrors" in result ? result.fieldErrors : undefined) ?? {});
            setFormError(result.error);
            toast.error(result.error);
            return;
          }
          setErrors({});
          toast.success("Settings saved. The website now shows the new details.");
          router.refresh();
        });
      }}
    >
      {GROUPS.map((group) => (
        <Panel key={group.title} title={group.title}>
          <div className="grid gap-5 sm:grid-cols-2">{group.fields.map((field) => renderField(field, field.name, base[field.name] ?? ""))}</div>
        </Panel>
      ))}

      <Panel title="Brand images">
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Logo" hint="SVG is not accepted; upload a transparent PNG or WebP. Until a logo is uploaded the site shows the company name as text." error={errors.logo_path}>
            {(p) => <ImageUploadField id={p.id} describedBy={p["aria-describedby"]} name="logo_path" bucket="media" defaultValue={base.logo_path || null} />}
          </Field>
          <Field label="Default social sharing image" hint="1200 × 630 px. Used when a page has no image of its own." error={errors.default_og_image_path}>
            {(p) => <ImageUploadField id={p.id} describedBy={p["aria-describedby"]} name="default_og_image_path" bucket="media" defaultValue={base.default_og_image_path || null} />}
          </Field>
        </div>
      </Panel>

      <Panel title="Translated text">
        <div role="tablist" aria-label="Language" className="mb-5 flex flex-wrap gap-1 border-b border-ink-900/10">
          {languages.map((language) => (
            <button
              key={language.code}
              type="button"
              role="tab"
              aria-selected={tab === language.code}
              onClick={() => setTab(language.code)}
              className={cn("-mb-px border-b-2 px-3 py-2 text-sm", tab === language.code ? "border-forest-700 font-semibold" : "border-transparent text-ink-600")}
            >
              {language.name}
              {language.isEnabled ? "" : " (not live)"}
            </button>
          ))}
        </div>
        {languages.map((language) => (
          <div key={language.code} role="tabpanel" hidden={tab !== language.code} className="grid gap-5 sm:grid-cols-2">
            {TRANSLATED.map((field) => renderField(field, `t.${language.code}.${field.name}`, translations[language.code]?.[field.name] ?? "", language.code))}
            {!language.isDefault ? <p className="text-xs text-ink-500 sm:col-span-2">Leave empty to fall back to the default language.</p> : null}
          </div>
        ))}
      </Panel>

      <Panel title="Form notifications">
        <Field
          label="Notification recipients"
          hint="One email address per line. They receive inquiries, messages, visit requests and applications. When empty, the NOTIFICATION_EMAIL server variable (comma-separated) is used."
          error={errors.notification_emails}
        >
          {(p) => <Textarea {...p} name="notification_emails" rows={4} defaultValue={base.notification_emails ?? ""} placeholder="sales@example.com" />}
        </Field>
        {!emailConfigured ? (
          <p className="mt-3 border-l-2 border-warning-700 bg-warning-50 px-3 py-2 text-sm">
            Email sending is not configured on the server (RESEND_API_KEY and EMAIL_FROM), so no notifications are sent yet. Submissions are still saved and visible in this dashboard.
          </p>
        ) : null}
      </Panel>

      <div className="sticky bottom-0 z-10 -mx-1 flex flex-wrap items-center gap-3 border-t border-ink-900/10 bg-fibre-100/95 px-1 py-3 backdrop-blur">
        <Button type="submit" loading={pending}>
          Save settings
        </Button>
        {formError ? <p role="alert" className="text-sm text-danger-700">{formError}</p> : null}
      </div>
    </form>
  );
}
