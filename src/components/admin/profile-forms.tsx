"use client";

import { SubmitButton } from "@/components/ui/submit-button";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Field, Input } from "@/components/ui/form-controls";
import { changePassword, updateProfileName } from "@/lib/actions/admin/profile";

export function NameForm({ name }: { name: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | undefined>();
  return (
    <form method="post"
      className="flex flex-wrap items-start gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(async () => {
          const result = await updateProfileName({ fullName: data.get("fullName") });
          if (!result.ok) {
            setError("fieldErrors" in result ? result.fieldErrors?.fullName : result.error);
            return;
          }
          setError(undefined);
          toast.success("Name updated");
          router.refresh();
        });
      }}
    >
      <Field label="Display name" error={error} className="min-w-60 flex-1">
        {(p) => <Input {...p} name="fullName" defaultValue={name} autoComplete="name" maxLength={120} />}
      </Field>
      <SubmitButton size="sm" loading={pending} className="mt-7">
        Save
      </SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  return (
    <form method="post"
      noValidate
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        startTransition(async () => {
          setFormError(null);
          const result = await changePassword({ current: data.get("current"), password: data.get("password"), confirm: data.get("confirm") });
          if (!result.ok) {
            setErrors(("fieldErrors" in result ? result.fieldErrors : undefined) ?? {});
            setFormError(result.error);
            return;
          }
          setErrors({});
          form.reset();
          toast.success("Password changed");
        });
      }}
    >
      <Field label="Current password" required error={errors.current}>
        {(p) => <Input {...p} name="current" type="password" autoComplete="current-password" />}
      </Field>
      <Field label="New password" required hint="At least 12 characters. A passphrase of several words works well." error={errors.password}>
        {(p) => <Input {...p} name="password" type="password" autoComplete="new-password" minLength={12} />}
      </Field>
      <Field label="Repeat new password" required error={errors.confirm}>
        {(p) => <Input {...p} name="confirm" type="password" autoComplete="new-password" />}
      </Field>
      {formError ? <p role="alert" className="text-sm text-danger-700">{formError}</p> : null}
      <SubmitButton size="sm" loading={pending}>
        Change password
      </SubmitButton>
    </form>
  );
}
