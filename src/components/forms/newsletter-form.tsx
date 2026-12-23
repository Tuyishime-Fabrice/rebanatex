"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CheckCircle2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { subscribeNewsletter, type FormErrorCode } from "@/lib/actions/public-forms";
import { newsletterSchema } from "@/lib/validation/public-forms";
import { noopSubscribe } from "@/lib/utils";

/** Footer newsletter sign-up: stores the address; success only after the server saved it. */
export function NewsletterForm() {
  const t = useTranslations("footer");
  const tForms = useTranslations("forms");
  const tValidation = useTranslations("validation");
  const locale = useLocale();
  const id = useId();
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [startedAt, setStartedAt] = useState(0);
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [pending, setPending] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [error, setError] = useState<FormErrorCode | null>(null);
  const [done, setDone] = useState(false);

  // Recorded after mount for the minimum-fill-time spam check.
  useEffect(() => {
    const timer = setTimeout(() => setStartedAt(Date.now() - 1), 0);
    return () => clearTimeout(timer);
  }, []);

  if (done) {
    return (
      <p role="status" className="flex items-center gap-2 text-[0.9375rem] text-cream">
        <CheckCircle2 className="size-5 text-sprout" aria-hidden="true" />
        {t("subscribed")}
      </p>
    );
  }

  return (
    <form
      method="post"
      noValidate
      className="relative"
      onSubmit={async (event) => {
        event.preventDefault();
        setError(null);
        const input = { email, website, startedAt, locale, sourcePath: window.location.pathname };
        const parsed = newsletterSchema.safeParse(input);
        if (!parsed.success) {
          setFieldError(tValidation(parsed.error.issues[0]?.message === "required" ? "required" : "email"));
          return;
        }
        setFieldError(null);
        setPending(true);
        try {
          const result = await subscribeNewsletter(input);
          if (result.ok) setDone(true);
          else if (result.error === "validation") setFieldError(tValidation("email"));
          else setError(result.error);
        } catch {
          setError("generic");
        } finally {
          setPending(false);
        }
      }}
    >
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor={`${id}-email`} className="sr-only">
          {t("newsletterEmail")}
        </label>
        <input
          id={`${id}-email`}
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={t("newsletterPlaceholder")}
          aria-invalid={fieldError ? true : undefined}
          aria-describedby={fieldError ? `${id}-error` : `${id}-note`}
          className="h-[52px] min-h-11 w-full min-w-0 shrink-0 rounded-full sm:w-auto sm:flex-1 border border-cream bg-transparent px-5 text-[0.9375rem] text-cream placeholder:text-[#9aa79f] focus:border-sprout focus:outline-none focus-visible:ring-2 focus-visible:ring-sprout/40"
        />
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            {tForms("honeypot")}
            <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} />
          </label>
        </div>
        <button
          type="submit"
          disabled={!hydrated || pending}
          className="h-[52px] min-h-11 shrink-0 rounded-full bg-sprout px-6 text-[0.9375rem] font-medium text-forest-900 transition-colors hover:bg-sprout-600 disabled:opacity-60"
        >
          {pending ? tForms("submitting") : t("subscribe")}
        </button>
      </div>
      {fieldError ? (
        <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-[#f2b8ae]">
          {fieldError}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="mt-2 text-sm text-[#f2b8ae]">
          {tForms(`errors.${error}`)}
        </p>
      ) : null}
      <p id={`${id}-note`} className="mt-3 text-xs text-mist">
        {t.rich("newsletterNote", { link: (chunks) => <Link href="/privacy" className="underline underline-offset-2 hover:text-cream">{chunks}</Link> })}
      </p>
    </form>
  );
}
