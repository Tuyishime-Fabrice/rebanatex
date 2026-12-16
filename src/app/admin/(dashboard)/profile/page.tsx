import type { Metadata } from "next";
import { NameForm, PasswordForm } from "@/components/admin/profile-forms";
import { DefinitionList, PageHeader, Panel } from "@/components/admin/ui";
import { ROLE_LABELS } from "@/lib/auth/permissions";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Your profile" };

export default async function ProfilePage() {
  const session = await requireStaff();
  return (
    <>
      <PageHeader title="Your profile" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Account">
          <DefinitionList items={[{ label: "Email", value: session.email }, { label: "Roles", value: session.roles.map((role) => ROLE_LABELS[role]).join(", ") }]} />
          <div className="mt-6">
            <NameForm name={session.fullName ?? ""} />
          </div>
          <p className="mt-4 text-xs text-ink-500">To change your email address or roles, ask a super administrator.</p>
        </Panel>
        <Panel title="Change password">
          <PasswordForm />
        </Panel>
      </div>
    </>
  );
}
