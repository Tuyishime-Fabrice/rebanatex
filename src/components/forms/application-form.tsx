"use client";

import { SubmitButton } from "@/components/ui/submit-button";
import { useState } from "react";
import { useForm, type FieldValues, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import type { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import { Field, Input, Textarea } from "@/components/ui/form-controls";
import { prepareApplicationUpload, submitApplication, type FormErrorCode } from "@/lib/actions/public-forms";
import {
  APPLICATION_MAX_FILE_BYTES,
  APPLICATION_MAX_SUPPORTING_FILES,
  APPLICATION_MIME_TYPES,
  applicationFieldsSchema,
  type ApplicationFieldsInput,
  type ApplicationFileMeta,
} from "@/lib/validation/public-forms";
import { ConsentField, FormErrorBanner, FormSuccess, Honeypot, applyServerErrors, useAntiSpam, useErrorTranslator } from "./form-kit";

const ACCEPT = ".pdf,.doc,.docx," + APPLICATION_MIME_TYPES.join(",");

function checkFile(file: File): string | null {
  if (!(APPLICATION_MIME_TYPES as readonly string[]).includes(file.type)) return "fileType";
  if (file.size > APPLICATION_MAX_FILE_BYTES) return "fileSize";
  return null;
}

/**
 * Job application with document uploads. Files go straight to the private
 * "job-applications" bucket through single-use signed upload URLs issued by
 * the server, so they never pass through the hosting platform's request-size
 * limit and are never publicly readable. The server then verifies every file
 * before the application is recorded.
 */
export function ApplicationForm({ jobId }: { jobId: string }) {
  const t = useTranslations("forms");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const translate = useErrorTranslator();
  const [error, setError] = useState<FormErrorCode | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const [phase, setPhase] = useState<"idle" | "uploading" | "submitting">("idle");
  const [cv, setCv] = useState<File | null>(null);
  const [supporting, setSupporting] = useState<File[]>([]);
  const [fileError, setFileError] = useState<{ cv?: string; supporting?: string }>({});

  const form = useForm<ApplicationFieldsInput, unknown, z.output<typeof applicationFieldsSchema>>({
    resolver: zodResolver(applicationFieldsSchema),
    mode: "onTouched",
    defaultValues: {
      jobId,
      fullName: "",
      email: "",
      phone: "",
      location: "",
      linkedinUrl: "",
      portfolioUrl: "",
      coverLetter: "",
      consent: false,
      website: "",
      startedAt: 0,
      locale,
    },
  });
  useAntiSpam(form, locale);
  const { register, handleSubmit, formState } = form;
  const errors = formState.errors;
  const busy = phase !== "idle";

  const validateFiles = (): boolean => {
    const next: { cv?: string; supporting?: string } = {};
    if (!cv) next.cv = "fileRequired";
    else next.cv = checkFile(cv) ?? undefined;
    if (supporting.length > APPLICATION_MAX_SUPPORTING_FILES) next.supporting = `fileCount:${APPLICATION_MAX_SUPPORTING_FILES}`;
    else next.supporting = supporting.map(checkFile).find(Boolean) ?? undefined;
    setFileError(next);
    return !next.cv && !next.supporting;
  };

  if (reference) {
    return <FormSuccess message={t("applicationSuccess", { reference })} />;
  }

  return (
    <form method="post"
      noValidate
      className="relative space-y-5"
      onSubmit={handleSubmit(
        async (values) => {
          setError(null);
          if (!validateFiles() || !cv) return setError("validation");
          const files = [cv, ...supporting];
          const meta: ApplicationFileMeta[] = files.map((file, index) => ({
            kind: index === 0 ? "cv" : "certificate",
            name: file.name.slice(0, 255),
            type: file.type as ApplicationFileMeta["type"],
            size: file.size,
          }));
          try {
            setPhase("uploading");
            const prepared = await prepareApplicationUpload({ jobId, files: meta, locale });
            if (!prepared.ok) {
              setError(prepared.error);
              return;
            }
            const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
            const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
            if (!url || !anonKey) return setError("unavailable");
            const storage = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } }).storage.from("job-applications");
            for (const upload of prepared.uploads) {
              const file = files[upload.index];
              const { error: uploadError } = await storage.uploadToSignedUrl(upload.path, upload.token, file, { contentType: file.type });
              if (uploadError) {
                setError("upload");
                return;
              }
            }
            setPhase("submitting");
            const result = await submitApplication({
              ...values,
              locale,
              uploadId: prepared.uploadId,
              uploadToken: prepared.uploadToken,
              files: prepared.uploads.map((upload) => ({ ...meta[upload.index], path: upload.path })),
            });
            if (result.ok) return setReference(result.reference);
            setError(result.error);
            applyServerErrors(form, result.fieldErrors);
          } catch {
            setError("generic");
          } finally {
            setPhase("idle");
          }
        },
        () => {
          validateFiles();
          setError("validation");
        },
      )}
    >
      <FormErrorBanner code={error} />
      <input type="hidden" {...register("jobId")} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t("fullName")} required error={translate(errors.fullName?.message)}>
          {(p) => <Input {...p} autoComplete="name" {...register("fullName")} />}
        </Field>
        <Field label={t("email")} required error={translate(errors.email?.message)}>
          {(p) => <Input {...p} type="email" autoComplete="email" {...register("email")} />}
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t("phone")} required hint={t("phoneHint")} error={translate(errors.phone?.message)}>
          {(p) => <Input {...p} type="tel" autoComplete="tel" {...register("phone")} />}
        </Field>
        <Field label={t("location")} optionalLabel={tCommon("optional")} error={translate(errors.location?.message)}>
          {(p) => <Input {...p} autoComplete="address-level2" {...register("location")} />}
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t("linkedin")} optionalLabel={tCommon("optional")} error={translate(errors.linkedinUrl?.message)}>
          {(p) => <Input {...p} type="url" inputMode="url" placeholder="https://" {...register("linkedinUrl")} />}
        </Field>
        <Field label={t("portfolio")} optionalLabel={tCommon("optional")} error={translate(errors.portfolioUrl?.message)}>
          {(p) => <Input {...p} type="url" inputMode="url" placeholder="https://" {...register("portfolioUrl")} />}
        </Field>
      </div>
      <Field label={t("cv")} required hint={t("cvHint")} error={translate(fileError.cv)}>
        {(p) => (
          <Input
            {...p}
            type="file"
            accept={ACCEPT}
            className="h-auto py-2 file:mr-3 file:rounded-sm file:border-0 file:bg-fibre-200 file:px-3 file:py-1.5 file:font-semibold"
            onChange={(event) => {
              const file = event.target.files?.[0] ?? null;
              setCv(file);
              setFileError((prev) => ({ ...prev, cv: file ? (checkFile(file) ?? undefined) : "fileRequired" }));
            }}
          />
        )}
      </Field>
      <Field label={t("supportingDocs")} optionalLabel={tCommon("optional")} hint={t("supportingDocsHint")} error={translate(fileError.supporting)}>
        {(p) => (
          <Input
            {...p}
            type="file"
            multiple
            accept={ACCEPT}
            className="h-auto py-2 file:mr-3 file:rounded-sm file:border-0 file:bg-fibre-200 file:px-3 file:py-1.5 file:font-semibold"
            onChange={(event) => {
              const list = Array.from(event.target.files ?? []);
              setSupporting(list);
              setFileError((prev) => ({
                ...prev,
                supporting:
                  list.length > APPLICATION_MAX_SUPPORTING_FILES
                    ? `fileCount:${APPLICATION_MAX_SUPPORTING_FILES}`
                    : (list.map(checkFile).find(Boolean) ?? undefined),
              }));
            }}
          />
        )}
      </Field>
      <Field label={t("coverLetter")} optionalLabel={tCommon("optional")} error={translate(errors.coverLetter?.message)}>
        {(p) => <Textarea {...p} rows={7} {...register("coverLetter")} />}
      </Field>
      <Honeypot register={register("website") as UseFormRegisterReturn<keyof FieldValues & string>} />
      <ConsentField registration={register("consent") as UseFormRegisterReturn<keyof FieldValues & string>} error={translate(errors.consent?.message)} />
      <SubmitButton size="lg" loading={busy}>
        {phase === "uploading" ? t("uploading") : phase === "submitting" ? t("submitting") : t("submitApplication")}
      </SubmitButton>
      <p className="sr-only" aria-live="polite">
        {phase === "uploading" ? t("uploading") : phase === "submitting" ? t("submitting") : ""}
      </p>
    </form>
  );
}
