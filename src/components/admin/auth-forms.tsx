"use client";

import { SubmitButton } from "@/components/ui/submit-button";
import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { Field, Input } from "@/components/ui/form-controls";
import { requestPasswordReset, signIn, updatePassword } from "@/lib/actions/auth";

function Alert({ tone, children }: { tone: "error" | "success"; children: React.ReactNode }) {
  const Icon = tone === "error" ? AlertCircle : CheckCircle2;
  return (
    <div role={tone === "error" ? "alert" : "status"} className={tone === "error" ? "flex gap-2 rounded-sm bg-danger-50 p-3 text-sm text-danger-700" : "flex gap-2 rounded-sm bg-forest-100 p-3 text-sm text-forest-800"}>
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}

export function LoginForm({ next, initialError }: { next?: string; initialError?: string }) {
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [pending, startTransition] = useTransition();
  return (
    <form method="post"
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setError(null);
        startTransition(async () => {
          const result = await signIn({ email: data.get("email"), password: data.get("password"), next });
          if (result && !result.ok) setError(result.error);
        });
      }}
    >
      {error ? <Alert tone="error">{error}</Alert> : null}
      <Field label="Email address" required>
        {(p) => <Input {...p} name="email" type="email" autoComplete="username" />}
      </Field>
      <Field label="Password" required>
        {(p) => <Input {...p} name="password" type="password" autoComplete="current-password" />}
      </Field>
      <SubmitButton className="w-full" size="lg" loading={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </SubmitButton>
      <p className="text-center text-sm">
        <Link href="/admin/login?forgot=1" className="text-forest-700 underline underline-offset-4">
          Forgot your password?
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();
  if (sent) {
    return <Alert tone="success">If an account exists for this address, a reset link has been sent. It expires in one hour.</Alert>;
  }
  return (
    <form method="post"
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setError(null);
        startTransition(async () => {
          const result = await requestPasswordReset({ email: data.get("email") });
          if (result.ok) setSent(true);
          else setError(result.error);
        });
      }}
    >
      {error ? <Alert tone="error">{error}</Alert> : null}
      <Field label="Email address" required>
        {(p) => <Input {...p} name="email" type="email" autoComplete="username" />}
      </Field>
      <SubmitButton className="w-full" size="lg" loading={pending}>
        Send reset link
      </SubmitButton>
      <p className="text-center text-sm">
        <Link href="/admin/login" className="text-forest-700 underline underline-offset-4">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}

export function NewPasswordForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  return (
    <form method="post"
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setError(null);
        startTransition(async () => {
          const result = await updatePassword({ password: data.get("password"), confirm: data.get("confirm") });
          if (result.ok) {
            router.replace("/admin");
            return;
          }
          setError(result.error);
          setFieldErrors(result.fieldErrors ?? {});
        });
      }}
    >
      {error ? <Alert tone="error">{error}</Alert> : null}
      <Field label="New password" required hint="At least 12 characters." error={fieldErrors.password}>
        {(p) => <Input {...p} name="password" type="password" autoComplete="new-password" minLength={12} />}
      </Field>
      <Field label="Confirm new password" required error={fieldErrors.confirm}>
        {(p) => <Input {...p} name="confirm" type="password" autoComplete="new-password" />}
      </Field>
      <SubmitButton className="w-full" size="lg" loading={pending}>
        Save password
      </SubmitButton>
    </form>
  );
}
