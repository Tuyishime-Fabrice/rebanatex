"use client";

import { SubmitButton } from "@/components/ui/submit-button";
import { useState } from "react";
import { useForm, type FieldValues, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import type { z } from "zod";
import { Field, Input, Textarea } from "@/components/ui/form-controls";
import { submitContactMessage, type FormErrorCode } from "@/lib/actions/public-forms";
import { contactSchema } from "@/lib/validation/public-forms";
import { ConsentField, FormErrorBanner, FormSuccess, Honeypot, applyServerErrors, useAntiSpam, useErrorTranslator } from "./form-kit";

type Values = z.input<typeof contactSchema>;

export function ContactForm() {
  const t = useTranslations("forms");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const translate = useErrorTranslator();
  const [error, setError] = useState<FormErrorCode | null>(null);
  const [done, setDone] = useState(false);

  const form = useForm<Values, unknown, z.output<typeof contactSchema>>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
    defaultValues: { fullName: "", email: "", phone: "", subject: "", message: "", consent: false, website: "", startedAt: 0, locale },
  });
  useAntiSpam(form, locale);
  const { register, handleSubmit, formState } = form;
  const errors = formState.errors;

  if (done) {
    return (
      <FormSuccess
        message={t("messageSuccess")}
        onReset={() => {
          form.reset();
          form.setValue("startedAt", Date.now());
          setDone(false);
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
        const result = await submitContactMessage({ ...values, locale });
        if (result.ok) return setDone(true);
        setError(result.error);
        applyServerErrors(form, result.fieldErrors);
      }, () => setError("validation"))}
    >
      <FormErrorBanner code={error} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t("fullName")} required error={translate(errors.fullName?.message)}>
          {(p) => <Input {...p} autoComplete="name" {...register("fullName")} />}
        </Field>
        <Field label={t("email")} required error={translate(errors.email?.message)}>
          {(p) => <Input {...p} type="email" autoComplete="email" {...register("email")} />}
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t("phone")} optionalLabel={tCommon("optional")} hint={t("phoneHint")} error={translate(errors.phone?.message)}>
          {(p) => <Input {...p} type="tel" autoComplete="tel" {...register("phone")} />}
        </Field>
        <Field label={t("subject")} required error={translate(errors.subject?.message)}>
          {(p) => <Input {...p} {...register("subject")} />}
        </Field>
      </div>
      <Field label={t("message")} required error={translate(errors.message?.message)}>
        {(p) => <Textarea {...p} rows={6} {...register("message")} />}
      </Field>
      <Honeypot register={register("website") as UseFormRegisterReturn<keyof FieldValues & string>} />
      <ConsentField registration={register("consent") as UseFormRegisterReturn<keyof FieldValues & string>} error={translate(errors.consent?.message)} />
      <SubmitButton size="lg" loading={formState.isSubmitting}>
        {formState.isSubmitting ? t("submitting") : t("submitMessage")}
      </SubmitButton>
    </form>
  );
}
