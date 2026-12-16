"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/form-controls";
import { inviteStaff, setStaffActive, setStaffRole } from "@/lib/actions/admin/staff";
import { formatDay } from "@/lib/admin/format";
import type { AppRole } from "@/lib/supabase/types";
import { ActionButton } from "./action-button";

interface RoleOption {
  value: AppRole;
  label: string;
  description: string;
}

export function InviteStaffForm({ roles, emailConfigured }: { roles: RoleOption[]; emailConfigured: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);
  const [role, setRole] = useState<AppRole>("editor");
  return (
    <div className="space-y-4">
      <form method="post"
        noValidate
        className="grid gap-4 sm:grid-cols-[1fr_1fr_14rem_auto] sm:items-start"
        onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const data = new FormData(form);
          startTransition(async () => {
            setFormError(null);
            setLink(null);
            const result = await inviteStaff({ fullName: data.get("fullName"), email: data.get("email"), role: data.get("role") });
            if (!result.ok) {
              setErrors(result.fieldErrors ?? {});
              setFormError(result.error);
              return;
            }
            setErrors({});
            form.reset();
            if (result.emailed) toast.success("Invitation sent by email");
            else setLink(result.link ?? null);
            router.refresh();
          });
        }}
      >
        <Field label="Full name" required error={errors.fullName}>
          {(p) => <Input {...p} name="fullName" autoComplete="off" />}
        </Field>
        <Field label="Email" required error={errors.email}>
          {(p) => <Input {...p} name="email" type="email" autoComplete="off" />}
        </Field>
        <Field label="Role" hint={roles.find((item) => item.value === role)?.description}>
          {(p) => (
            <Select {...p} name="role" value={role} onChange={(event) => setRole(event.target.value as AppRole)}>
              {roles.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Button type="submit" loading={pending} className="sm:mt-7">
          Invite
        </Button>
      </form>
      {formError ? <p role="alert" className="text-sm text-danger-700">{formError}</p> : null}
      {!emailConfigured ? <p className="text-xs text-ink-500">Email is not configured, so you will get a one-time link to pass on yourself.</p> : null}
      {link ? (
        <div role="status" className="border-l-2 border-warning-700 bg-warning-50 p-3 text-sm">
          <p className="font-semibold">Account created. Send this one-time link to the person over a private channel:</p>
          <p className="mt-2 break-all font-mono text-xs">{link}</p>
          <p className="mt-2 text-xs">It lets them set a password, works once and expires in 24 hours. It is not shown again.</p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="mt-2"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(link);
                toast.success("Link copied");
              } catch {
                toast.error("Copying is not allowed in this browser; select the link instead.");
              }
            }}
          >
            Copy link
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export function StaffRow({
  profile,
  roles,
  roleOptions,
  isSelf,
}: {
  profile: { id: string; email: string; name: string | null; active: boolean; createdAt: string };
  roles: AppRole[];
  roleOptions: RoleOption[];
  isSelf: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const toggleRole = (role: AppRole, grant: boolean) =>
    startTransition(async () => {
      const result = await setStaffRole({ userId: profile.id, role, grant });
      if (!result.ok) toast.error(result.error);
      else {
        toast.success(grant ? "Role granted" : "Role removed");
        router.refresh();
      }
    });
  return (
    <tr className={profile.active ? undefined : "opacity-60"}>
      <td>
        <span className="font-medium">{profile.name ?? "—"}</span>
        {isSelf ? <span className="ml-2 text-xs text-ink-500">(you)</span> : null}
        <span className="block text-xs text-ink-500">{profile.email}</span>
      </td>
      <td>
        <fieldset disabled={pending} className="flex flex-wrap gap-x-4 gap-y-1">
          <legend className="sr-only">Roles for {profile.email}</legend>
          {roleOptions.map((role) => (
            <label key={role.value} className="inline-flex items-center gap-1.5 text-sm" title={role.description}>
              <input type="checkbox" className="size-4 accent-forest-700" checked={roles.includes(role.value)} onChange={(event) => toggleRole(role.value, event.target.checked)} />
              {role.label}
            </label>
          ))}
        </fieldset>
        {!roles.length ? <p className="mt-1 text-xs text-warning-700">No role: this person cannot use the dashboard.</p> : null}
      </td>
      <td>
        {isSelf ? (
          <span className="text-sm">Active</span>
        ) : (
          <ActionButton
            action={() => setStaffActive({ userId: profile.id, active: !profile.active })}
            variant="ghost"
            successMessage={profile.active ? "Account deactivated" : "Account reactivated"}
            confirm={
              profile.active
                ? { title: `Deactivate ${profile.email}?`, body: "They lose dashboard access immediately. Their past activity is kept. You can reactivate the account later.", confirmLabel: "Deactivate", danger: true }
                : undefined
            }
          >
            {profile.active ? "Active · Deactivate" : "Inactive · Reactivate"}
          </ActionButton>
        )}
      </td>
      <td className="whitespace-nowrap text-ink-600">{formatDay(profile.createdAt)}</td>
    </tr>
  );
}
