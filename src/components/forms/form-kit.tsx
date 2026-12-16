"use client";

import { useEffect, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { CheckCircle2, AlertCircle } from "lucide-react";
import type { FieldErrors, FieldValues, Path, UseFormReturn } from "react-hook-form";
import { Link } from "@/i18n/navigation";
import { Checkbox } from "@/components/ui/form-controls";
import { parseValidationMessage } from "@/lib/validation/public-forms";
import type { FormErrorCode } from "@/lib/actions/public-forms";

/** Translates a validation key such as "tooShort:10" into the visitor's language. */
export function useErrorTranslator() {
  const t = useTranslations("validation");
  return (message: string | undefined): string | undefined => {
    const parsed = parseValidationMessage(message);
    if (!parsed) return undefined;
    return t.has(parsed.key) ? t(parsed.key, parsed.values) : t("required");
  };
}

export function fieldError<T extends FieldValues>(errors: FieldErrors<T>, name: string): string | undefined {
  const parts = name.split(".");
  let node: unknown = errors;
  for (const part of parts) node = (node as Record<string, unknown> | undefined)?.[part];
  return (node as { message?: string } | undefined)?.message;
}

/** Sets anti-spam values after mount (never during render). */
export function useAntiSpam<T extends FieldValues>(form: UseFormReturn<T>, locale: string) {
  useEffect(() => {
    form.setValue("startedAt" as Path<T>, Date.now() as never);
    form.setValue("locale" as Path<T>, locale as never);
  }, [form, locale]);
}

/** Applies server-side field errors to the form. */
export function applyServerErrors<T extends FieldValues>(form: UseFormReturn<T>, errors: Record<string, string> | undefined) {
  if (!errors) return;
  let first = true;
  for (const [name, message] of Object.entries(errors)) {
    form.setError(name as Path<T>, { type: "server", message }, { shouldFocus: first });
    first = false;
  }
}

/** Invisible to people, tempting to bots. */
export function Honeypot({ register }: { register: ReturnType<UseFormReturn<FieldValues>["register"]> }) {
  const t = useTranslations("forms");
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        {t("honeypot")}
        <input type="text" tabIndex={-1} autoComplete="off" {...register} />
      </label>
    </div>
  );
}

export function ConsentField({ registration, error }: { registration: ReturnType<UseFormReturn<FieldValues>["register"]>; error?: string }) {
  const t = useTranslations("forms");
  return (
    <div>
      <label className="flex items-start gap-3 text-sm leading-relaxed text-ink-700">
        <Checkbox {...registration} aria-invalid={error ? true : undefined} aria-describedby={error ? "consent-error" : undefined} />
        <span>
          {t.rich("consent", {
            link: (chunks) => (
              <Link href="/privacy" className="font-semibold text-forest-700 underline underline-offset-4" target="_blank">
                {chunks}
              </Link>
            ),
          })}
        </span>
      </label>
      {error ? (
        <p id="consent-error" className="mt-1.5 text-sm text-danger-700" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function FormErrorBanner({ code }: { code: FormErrorCode | null }) {
  const t = useTranslations("forms.errors");
  if (!code) return null;
  return (
    <div role="alert" className="flex gap-3 border border-danger-700/25 bg-danger-50 p-4 text-sm text-danger-700">
      <AlertCircle className="size-5 shrink-0" aria-hidden="true" />
      <p>{t(code)}</p>
    </div>
  );
}

export function FormSuccess({ message, onReset }: { message: ReactNode; onReset?: () => void }) {
  const t = useTranslations("forms");
  return (
    <div role="status" aria-live="polite" className="border border-success-700/20 bg-success-50 p-6 sm:p-8" tabIndex={-1} ref={(node) => node?.focus()}>
      <div className="flex items-start gap-3">
        <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-success-700" aria-hidden="true" />
        <div>
          <p className="font-display text-xl text-ink-950">{t("successTitle")}</p>
          <p className="mt-2 leading-relaxed text-ink-700">{message}</p>
          {onReset ? (
            <button type="button" onClick={onReset} className="mt-5 text-sm font-semibold text-forest-700 underline underline-offset-4">
              {t("sendAnother")}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
