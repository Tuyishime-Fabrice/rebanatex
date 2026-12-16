import type { Metadata } from "next";
import { InviteStaffForm, StaffRow } from "@/components/admin/staff-forms";
import { PageHeader, Panel, Table } from "@/components/admin/ui";
import { ROLE_DESCRIPTIONS, ROLE_LABELS } from "@/lib/auth/permissions";
import { requireStaff } from "@/lib/auth/session";
import { isEmailConfigured } from "@/lib/services/email";
import { isServiceClientConfigured } from "@/lib/supabase/admin";
import { Constants } from "@/lib/supabase/database.types";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Staff & roles" };

export default async function UsersPage() {
  const session = await requireStaff("users");
  const supabase = await createSupabaseServerClient();
  const [{ data: profiles, error }, { data: roles }] = await Promise.all([
    supabase.from("profiles").select("id, email, full_name, is_active, last_seen_at, created_at").order("created_at"),
    supabase.from("user_roles").select("user_id, role"),
  ]);
  const roleOptions = Constants.public.Enums.app_role.map((role) => ({ value: role, label: ROLE_LABELS[role], description: ROLE_DESCRIPTIONS[role] }));
  return (
    <>
      <PageHeader title="Staff & roles" description="Who can sign in to the dashboard and what each person can manage. Public sign-up is disabled; accounts are created by invitation only." />
      <Panel title="Invite a staff member" className="mb-6">
        {isServiceClientConfigured() ? (
          <InviteStaffForm roles={roleOptions} emailConfigured={isEmailConfigured()} />
        ) : (
          <p className="text-sm text-ink-600">Invitations need SUPABASE_SERVICE_ROLE_KEY on the server. Until it is set, run <code>npm run admin:create</code> from a trusted machine.</p>
        )}
      </Panel>
      {error ? <p role="alert" className="mb-4 text-sm text-danger-700">Staff could not be loaded: {error.message}</p> : null}
      <Table>
        <thead>
          <tr>
            <th>Person</th>
            <th>Roles</th>
            <th>Status</th>
            <th>Joined</th>
          </tr>
        </thead>
        <tbody>
          {(profiles ?? []).map((profile) => (
            <StaffRow
              key={profile.id}
              profile={{ id: profile.id, email: profile.email, name: profile.full_name, active: profile.is_active, createdAt: profile.created_at }}
              roles={(roles ?? []).filter((row) => row.user_id === profile.id).map((row) => row.role)}
              roleOptions={roleOptions}
              isSelf={profile.id === session.userId}
            />
          ))}
        </tbody>
      </Table>
      <Panel title="What each role can do" className="mt-6">
        <dl className="grid gap-4 sm:grid-cols-2">
          {roleOptions.map((role) => (
            <div key={role.value}>
              <dt className="font-semibold">{role.label}</dt>
              <dd className="text-sm text-ink-600">{role.description}</dd>
            </div>
          ))}
        </dl>
      </Panel>
    </>
  );
}
