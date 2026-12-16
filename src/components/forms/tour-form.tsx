"use client";

import { SubmitButton } from "@/components/ui/submit-button";
import { useState, useSyncExternalStore } from "react";
import { noopSubscribe } from "@/lib/utils";
import { useForm, type FieldValues, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import type { z } from "zod";
import { Field, Input, Select, Textarea } from "@/components/ui/form-controls";
import { submitTourRequest, type FormErrorCode } from "@/lib/actions/public-forms";
import { VISIT_TIMES, VISITOR_TYPES, earliestVisitDate, tourSchema, type TourInput } from "@/lib/validation/public-forms";
import { ConsentField, FormErrorBanner, FormSuccess, Honeypot, applyServerErrors, useAntiSpam, useErrorTranslator } from "./form-kit";

/**
 * Factory visit request. Submissions are stored as "pending" and are never
 * presented as confirmed: the team approves or reschedules them in the dashboard.
 */
export function TourForm() {
  const t = useTranslations("forms");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const translate = useErrorTranslator();
  const [error, setError] = useState<FormErrorCode | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  // Computed after mount so the prerendered form does not depend on the build date.
  const minDate = useSyncExternalStore(noopSubscribe, earliestVisitDate, () => undefined);

  const form = useForm<TourInput, unknown, z.output<typeof tourSchema>>({
    resolver: zodResolver(tourSchema),
    mode: "onTouched",
    defaultValues: {
      fullName: "",
      organization: "",
      visitorType: "individual",
      email: "",
      phone: "",
      preferredDate: "",
      alternativeDate: "",
      preferredTime: "flexible",
      visitorCount: 1,
      purpose: "",
      specialRequirements: "",
      consent: false,
      website: "",
      startedAt: 0,
      locale,
    },
  });
  useAntiSpam(form, locale);
  const { register, handleSubmit, formState } = form;
  const errors = formState.errors;

  if (reference) {
    return (
      <FormSuccess
        message={t("visitSuccess", { reference })}
        onReset={() => {
          form.reset();
          form.setValue("startedAt", Date.now());
          setReference(null);
        }}
      />
    );
  }

  return (
    <form method="post"
      noValidate
      className="relative space-y-5"
      onSubmit={handleSubmit(async (values) => {
        setError(null);
        const result = await submitTourRequest({ ...values, locale });
        if (result.ok) return setReference(result.reference);
        setError(result.error);
        applyServerErrors(form, result.fieldErrors);
      }, () => setError("validation"))}
    >
      <FormErrorBanner code={error} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t("fullName")} required error={translate(errors.fullName?.message)}>
          {(p) => <Input {...p} autoComplete="name" {...register("fullName")} />}
        </Field>
        <Field label={t("visitorType")} required error={translate(errors.visitorType?.message)}>
          {(p) => (
            <Select {...p} {...register("visitorType")}>
              {VISITOR_TYPES.map((value) => (
                <option key={value} value={value}>
                  {t(`visitorTypes.${value}`)}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      <Field label={t("organization")} optionalLabel={tCommon("optional")} error={translate(errors.organization?.message)}>
        {(p) => <Input {...p} autoComplete="organization" {...register("organization")} />}
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t("email")} required error={translate(errors.email?.message)}>
          {(p) => <Input {...p} type="email" autoComplete="email" {...register("email")} />}
        </Field>
        <Field label={t("phone")} required hint={t("phoneHint")} error={translate(errors.phone?.message)}>
          {(p) => <Input {...p} type="tel" autoComplete="tel" {...register("phone")} />}
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <Field label={t("preferredDate")} required error={translate(errors.preferredDate?.message)}>
          {(p) => <Input {...p} type="date" min={minDate} {...register("preferredDate")} />}
        </Field>
        <Field label={t("alternativeDate")} optionalLabel={tCommon("optional")} error={translate(errors.alternativeDate?.message)}>
          {(p) => <Input {...p} type="date" min={minDate} {...register("alternativeDate")} />}
        </Field>
        <Field label={t("preferredTime")} required error={translate(errors.preferredTime?.message)}>
          {(p) => (
            <Select {...p} {...register("preferredTime")}>
              {VISIT_TIMES.map((value) => (
                <option key={value} value={value}>
                  {t(`times.${value}`)}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      <Field label={t("visitorCount")} required error={translate(errors.visitorCount?.message)}>
        {(p) => <Input {...p} type="number" inputMode="numeric" min={1} max={200} className="max-w-40" {...register("visitorCount")} />}
      </Field>
      <Field label={t("purpose")} required error={translate(errors.purpose?.message)}>
        {(p) => <Textarea {...p} rows={4} {...register("purpose")} />}
      </Field>
      <Field label={t("specialRequirements")} optionalLabel={tCommon("optional")} error={translate(errors.specialRequirements?.message)}>
        {(p) => <Textarea {...p} rows={3} {...register("specialRequirements")} />}
      </Field>
      <Honeypot register={register("website") as UseFormRegisterReturn<keyof FieldValues & string>} />
      <ConsentField registration={register("consent") as UseFormRegisterReturn<keyof FieldValues & string>} error={translate(errors.consent?.message)} />
      <SubmitButton size="lg" loading={formState.isSubmitting}>
        {formState.isSubmitting ? t("submitting") : t("submitVisit")}
      </SubmitButton>
    </form>
  );
}
