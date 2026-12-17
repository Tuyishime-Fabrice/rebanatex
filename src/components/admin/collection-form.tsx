"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AlertCircle, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/form-controls";
import { ImageUploadField } from "./image-upload";
import { saveCollectionItem } from "@/lib/actions/admin/collections";
import type { FieldConfig } from "@/lib/admin/collections";
import { slugify, cn } from "@/lib/utils";

export interface FormLanguage {
  code: string;
  name: string;
  isDefault: boolean;
  isEnabled: boolean;
}

type Row = Record<string, unknown>;

interface CollectionFormProps {
  collectionKey: string;
  itemId: string | null;
  fields: (FieldConfig & { locked?: boolean })[];
  translatedFields: FieldConfig[];
  languages: FormLanguage[];
  base: Row;
  translations: Record<string, Row>;
  relationOptions: Record<string, { value: string; label: string }[]>;
  iconNames: string[];
  titleField: { source: "base" | "tr"; field: string };
  publicUrl?: string | null;
}

function toLocalDateTime(value: unknown): string {
  if (typeof value !== "string" || !value) return "";
  return new Date(new Date(value).getTime() + 2 * 3600_000).toISOString().slice(0, 16);
}

function FieldInput({
  field,
  name,
  value,
  error,
  relationOptions,
  iconNames,
  locked,
  isNew,
  onTitleBlur,
}: {
  field: FieldConfig;
  name: string;
  value: unknown;
  error?: string;
  relationOptions?: { value: string; label: string }[];
  iconNames: string[];
  locked?: boolean;
  isNew: boolean;
  onTitleBlur?: (value: string) => void;
}) {
  const disabled = locked || (field.readOnlyOnEdit && !isNew);
  const hint = locked ? `${field.hint ? `${field.hint} ` : ""}Your role cannot change this field.` : field.hint;
  if (field.type === "checkbox") {
    return (
      <div className={cn("sm:col-span-2", error && "rounded-sm bg-danger-50 p-2")}>
        <label className="flex items-start gap-2.5 text-sm font-semibold">
          <Checkbox name={name} defaultChecked={value === true} disabled={disabled} className="mt-0.5" />
          <span>
            {field.label}
            {hint ? <span className="block text-xs font-normal text-ink-500">{hint}</span> : null}
          </span>
        </label>
        {error ? <p role="alert" className="mt-1 text-xs text-danger-700">{error}</p> : null}
        {disabled && value === true ? <input type="hidden" name={name} value="on" /> : null}
      </div>
    );
  }
  const wide = !field.half || field.type === "image" || field.type === "markdown" || field.type === "textarea" || field.type === "list";
  return (
    <Field label={field.label} required={field.required} hint={hint} error={error} className={wide ? "sm:col-span-2" : undefined}>
      {(p) => {
        const common = { ...p, name, disabled };
        const str = value === null || value === undefined ? "" : Array.isArray(value) ? value.join("\n") : String(value);
        switch (field.type) {
          case "markdown":
            return (
              <>
                <Textarea {...common} rows={8} defaultValue={str} className="font-mono text-sm" />
                <span className="mt-1 block text-xs text-ink-500">Formatting: ## Heading, **bold**, *italic*, - list item, [link text](https://…). Leave a blank line between paragraphs.</span>
              </>
            );
          case "textarea":
            return <Textarea {...common} rows={3} defaultValue={str} maxLength={field.max} />;
          case "list":
            return <Textarea {...common} rows={Math.min(field.maxItems ?? 4, 5)} defaultValue={str} />;
          case "select":
            return (
              <Select {...common} defaultValue={str || String(field.default ?? "")}>
                {!field.required ? <option value="">—</option> : null}
                {field.options?.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            );
          case "relation":
            return (
              <Select {...common} defaultValue={str}>
                <option value="">{field.required ? "Choose…" : "None"}</option>
                {relationOptions?.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            );
          case "icon":
            return (
              <Select {...common} defaultValue={str || String(field.default ?? "")}>
                {iconNames.map((icon) => (
                  <option key={icon} value={icon}>
                    {icon}
                  </option>
                ))}
              </Select>
            );
          case "integer":
          case "number":
            return <Input {...common} type="number" inputMode={field.type === "integer" ? "numeric" : "decimal"} step={field.type === "integer" ? 1 : "any"} min={field.min} max={field.max} defaultValue={str} />;
          case "date":
            return <Input {...common} type="date" defaultValue={str.slice(0, 10)} />;
          case "datetime":
            return <Input {...common} type="datetime-local" defaultValue={toLocalDateTime(value)} />;
          case "image":
            return <ImageUploadField id={p.id} describedBy={p["aria-describedby"]} name={name} bucket={field.bucket ?? "media"} defaultValue={str || null} disabled={disabled} />;
          case "url":
            return <Input {...common} type="url" inputMode="url" placeholder="https://" defaultValue={str} />;
          default:
            return (
              <Input
                {...common}
                defaultValue={str}
                maxLength={field.max}
                onBlur={onTitleBlur ? (event) => onTitleBlur(event.currentTarget.value) : undefined}
                data-field={field.type === "slug" ? "slug" : undefined}
              />
            );
        }
      }}
    </Field>
  );
}

export function CollectionForm(props: CollectionFormProps) {
  const { collectionKey, itemId, fields, translatedFields, languages, base, translations, relationOptions, iconNames, titleField, publicUrl } = props;
  const router = useRouter();
  const isNew = itemId === null;
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [tab, setTab] = useState(languages[0]?.code ?? "en");

  // On new items, suggest a slug from the title.
  const suggestSlug = (title: string) => {
    if (!isNew) return;
    const slugInput = document.querySelector<HTMLInputElement>('input[data-field="slug"]');
    if (slugInput && !slugInput.value && title) slugInput.value = slugify(title);
  };

  const tabHasError = (code: string) => Object.keys(fieldErrors).some((key) => key.startsWith(`t.${code}.`));

  return (
    <form method="post"
      noValidate
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        setError(null);
        startTransition(async () => {
          const result = await saveCollectionItem(collectionKey, itemId, formData);
          if (!result.ok) {
            setError(result.error);
            setFieldErrors(result.fieldErrors ?? {});
            const firstTranslationError = Object.keys(result.fieldErrors ?? {}).find((key) => key.startsWith("t."));
            if (firstTranslationError) setTab(firstTranslationError.split(".")[1]);
            toast.error(result.error);
            return;
          }
          setFieldErrors({});
          toast.success(isNew ? "Created" : "Saved");
          if (isNew) router.push(`/admin/content/${collectionKey}/${result.id}`);
          else router.refresh();
        });
      }}
    >
      {error ? (
        <div role="alert" className="flex gap-2 rounded-sm bg-danger-50 p-3 text-sm text-danger-700">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      ) : null}

      {fields.length ? (
        <section className="border border-ink-900/10 bg-fibre-50 p-5" aria-labelledby="settings-heading">
          <h2 id="settings-heading" className="mb-5 font-sans text-base font-semibold">
            Settings
          </h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {fields.map((field) => (
              <FieldInput
                key={field.name}
                field={field}
                name={`f.${field.name}`}
                value={base[field.name] ?? (isNew ? field.default : undefined)}
                error={fieldErrors[`f.${field.name}`]}
                relationOptions={relationOptions[field.name]}
                iconNames={iconNames}
                locked={field.locked}
                isNew={isNew}
                onTitleBlur={titleField.source === "base" && titleField.field === field.name ? suggestSlug : undefined}
              />
            ))}
          </div>
        </section>
      ) : null}

      {translatedFields.length ? (
        <section className="border border-ink-900/10 bg-fibre-50" aria-labelledby="content-heading">
          <div className="border-b border-ink-900/10 px-5 pt-4">
            <h2 id="content-heading" className="font-sans text-base font-semibold">
              Content
            </h2>
            <p className="mt-1 text-xs text-ink-500">
              The default language is required. Other languages are optional; leave every field empty to remove a translation. Pages fall back to the default language when a translation is missing.
            </p>
            <div role="tablist" aria-label="Languages" className="mt-3 flex gap-1">
              {languages.map((language) => (
                <button
                  key={language.code}
                  type="button"
                  role="tab"
                  id={`tab-${language.code}`}
                  aria-controls={`panel-${language.code}`}
                  aria-selected={tab === language.code}
                  onClick={() => setTab(language.code)}
                  className={cn(
                    "-mb-px border-b-2 px-3 py-2 text-sm font-semibold",
                    tab === language.code ? "border-forest-700 text-ink-900" : "border-transparent text-ink-500 hover:text-ink-900",
                  )}
                >
                  {language.name}
                  {language.isDefault ? <span className="ml-1 text-xs font-normal">(default)</span> : null}
                  {!language.isEnabled ? <span className="ml-1 text-xs font-normal">(not live)</span> : null}
                  {!language.isDefault && translations[language.code] ? <span className="ml-1.5 inline-block size-1.5 rounded-full bg-forest-600 align-middle" aria-label="has content" /> : null}
                  {tabHasError(language.code) ? <span className="ml-1.5 inline-block size-1.5 rounded-full bg-danger-700 align-middle" aria-label="has errors" /> : null}
                </button>
              ))}
            </div>
          </div>
          {languages.map((language) => (
            <div key={language.code} role="tabpanel" id={`panel-${language.code}`} aria-labelledby={`tab-${language.code}`} hidden={tab !== language.code} className="grid gap-5 p-5 sm:grid-cols-2" lang={language.code}>
              {translatedFields.map((field) => (
                <FieldInput
                  key={field.name}
                  field={{ ...field, required: field.required && language.isDefault }}
                  name={`t.${language.code}.${field.name}`}
                  value={translations[language.code]?.[field.name]}
                  error={fieldErrors[`t.${language.code}.${field.name}`]}
                  iconNames={iconNames}
                  isNew={isNew}
                  onTitleBlur={language.isDefault && titleField.source === "tr" && titleField.field === field.name ? suggestSlug : undefined}
                />
              ))}
            </div>
          ))}
        </section>
      ) : null}

      <div className="sticky bottom-0 z-10 -mx-1 flex flex-wrap items-center gap-3 border-t border-ink-900/10 bg-fibre-100/95 px-1 py-3 backdrop-blur">
        <Button type="submit" loading={pending}>
          {isNew ? "Create" : "Save changes"}
        </Button>
        {publicUrl ? (
          <a href={publicUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-forest-700">
            View on website <ExternalLink className="size-3.5" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        ) : null}
      </div>
    </form>
  );
}
