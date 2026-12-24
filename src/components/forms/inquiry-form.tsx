"use client";

import { SubmitButton } from "@/components/ui/submit-button";
import { useEffect, useState } from "react";
import { useForm, type FieldValues, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import type { z } from "zod";
import { Field, Input, Select, Textarea } from "@/components/ui/form-controls";
import { submitInquiry, type FormErrorCode } from "@/lib/actions/public-forms";
import {
  BUSINESS_INQUIRY_TYPES,
  CONTACT_CHANNELS,
  inquirySchema,
  type InquiryInput,
} from "@/lib/validation/public-forms";
import { ConsentField, FormErrorBanner, FormSuccess, Honeypot, applyServerErrors, useAntiSpam, useErrorTranslator } from "./form-kit";

type Values = InquiryInput;
type Variant = "business" | "product" | "quotation";

interface InquiryFormProps {
  variant: Variant;
  /** Pre-selected business inquiry type (business variant). */
  defaultType?: (typeof BUSINESS_INQUIRY_TYPES)[number];
  productId?: string;
  productName?: string;
  /** Items for a quotation request. */
  items?: { productId: string; quantity?: number; notes?: string }[];
  sourcePath?: string;
  onSuccess?: (reference: string) => void;
  submitLabel?: string;
}

export function InquiryForm({ variant, defaultType, productId, productName, items, sourcePath, onSuccess, submitLabel }: InquiryFormProps) {
  const t = useTranslations("forms");
  const tCommon = useTranslations("common");
  const tValidation = useTranslations("validation");
  const locale = useLocale();
  const translate = useErrorTranslator();
  const [error, setError] = useState<FormErrorCode | null>(null);
  const [reference, setReference] = useState<string | null>(null);

  const type = variant === "product" ? "product" : variant === "quotation" ? "quotation" : (defaultType ?? "wholesale");
  const form = useForm<Values, unknown, z.output<typeof inquirySchema>>({
    resolver: zodResolver(inquirySchema),
    mode: "onTouched",
    defaultValues: {
      type,
      fullName: "",
      companyName: "",
      jobTitle: "",
      email: "",
      phone: "",
      country: "",
      city: "",
      message: "",
      quantityEstimate: "",
      budgetRange: "",
      timeline: "",
      preferredContact: "email",
      productId,
      sourcePath,
      items,
      consent: false,
      website: "",
      startedAt: 0,
      locale,
    },
  });
  useAntiSpam(form, locale);
  // The quotation list is edited outside this form; keep the validated copy in sync.
  useEffect(() => {
    if (variant === "quotation") form.setValue("items", items ?? [], { shouldValidate: form.formState.isSubmitted });
  }, [form, items, variant]);
  const { register, handleSubmit, formState } = form;
  const errors = formState.errors;
  const optional = tCommon("optional");
  const isBusiness = variant !== "product";

  if (reference) {
    return (
      <FormSuccess
        message={t("inquirySuccess", { reference })}
        onReset={
          variant === "quotation"
            ? undefined
            : () => {
                form.reset();
                form.setValue("startedAt", Date.now());
                setReference(null);
              }
        }
      />
    );
  }

  return (
    <form method="post"
      noValidate
      className="relative space-y-5"
      onSubmit={handleSubmit(async (values) => {
        setError(null);
        const result = await submitInquiry({ ...values, items: variant === "quotation" ? items : undefined, locale });
        if (result.ok) {
          setReference(result.reference);
          onSuccess?.(result.reference);
          return;
        }
        setError(result.error);
        applyServerErrors(form, result.fieldErrors);
      }, () => setError("validation"))}
    >
      <FormErrorBanner code={error} />
      {errors.items?.message ? (
        <p role="alert" className="text-sm text-danger-700">
          {tValidation("itemsRequired")}
        </p>
      ) : null}

      {variant === "business" ? (
        <Field label={t("inquiryType")} required error={translate(errors.type?.message)}>
          {(p) => (
            <Select {...p} defaultValue={type} {...register("type")}>
              {BUSINESS_INQUIRY_TYPES.map((value) => (
                <option key={value} value={value}>
                  {t(`inquiryTypes.${value}`)}
                </option>
              ))}
            </Select>
          )}
        </Field>
      ) : null}
      {variant === "product" && productName ? (
        <p className="text-sm text-ink-600">
          {t("product")}: <span className="font-semibold text-ink-900">{productName}</span>
        </p>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t("fullName")} required error={translate(errors.fullName?.message)}>
          {(p) => <Input {...p} autoComplete="name" {...register("fullName")} />}
        </Field>
        <Field label={t("company")} optionalLabel={optional} error={translate(errors.companyName?.message)}>
          {(p) => <Input {...p} autoComplete="organization" {...register("companyName")} />}
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t("email")} required error={translate(errors.email?.message)}>
          {(p) => <Input {...p} type="email" autoComplete="email" {...register("email")} />}
        </Field>
        <Field label={t("phone")} optionalLabel={optional} hint={t("phoneHint")} error={translate(errors.phone?.message)}>
          {(p) => <Input {...p} type="tel" autoComplete="tel" {...register("phone")} />}
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t("country")} optionalLabel={optional} error={translate(errors.country?.message)}>
          {(p) => <Input {...p} autoComplete="country-name" {...register("country")} />}
        </Field>
        <Field label={t("preferredContact")} error={translate(errors.preferredContact?.message)}>
          {(p) => (
            <Select {...p} {...register("preferredContact")}>
              {CONTACT_CHANNELS.map((value) => (
                <option key={value} value={value}>
                  {t(`contactChannels.${value}`)}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      {isBusiness || variant === "product" ? (
        <div className="grid gap-5 sm:grid-cols-2">
          {variant !== "quotation" ? (
            <Field label={t("quantity")} optionalLabel={optional} hint={t("quantityHint")} error={translate(errors.quantityEstimate?.message)}>
              {(p) => <Input {...p} {...register("quantityEstimate")} />}
            </Field>
          ) : null}
          <Field label={t("timeline")} optionalLabel={optional} hint={t("timelineHint")} error={translate(errors.timeline?.message)}>
            {(p) => <Input {...p} {...register("timeline")} />}
          </Field>
          {variant === "business" ? (
            <Field label={t("budget")} optionalLabel={optional} error={translate(errors.budgetRange?.message)}>
              {(p) => <Input {...p} {...register("budgetRange")} />}
            </Field>
          ) : null}
        </div>
      ) : null}
      <Field label={t("message")} required={variant !== "quotation"} optionalLabel={variant === "quotation" ? optional : undefined} error={translate(errors.message?.message)}>
        {(p) => <Textarea {...p} rows={6} {...register("message")} />}
      </Field>
      <Honeypot register={register("website") as UseFormRegisterReturn<keyof FieldValues & string>} />
      <ConsentField registration={register("consent") as UseFormRegisterReturn<keyof FieldValues & string>} error={translate(errors.consent?.message)} />
      <SubmitButton size="lg" loading={formState.isSubmitting}>
        {formState.isSubmitting ? t("submitting") : (submitLabel ?? t("submitInquiry"))}
      </SubmitButton>
    </form>
  );
}
