import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/admin/action-button";
import { MessageForm } from "@/components/admin/operations-forms";
import { DefinitionList, PageHeader, Panel, StatusBadge } from "@/components/admin/ui";
import { deleteMessage } from "@/lib/actions/admin/operations";
import { formatDateTime } from "@/lib/admin/format";
import { requireStaff } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Message" };

export default async function MessagePage({ params }: PageProps<"/admin/messages/[id]">) {
  const session = await requireStaff("operations");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createSupabaseServerClient();
  const { data: message } = await supabase.from("contact_messages").select("*").eq("id", id).maybeSingle();
  if (!message) notFound();
  // Opening a new message marks it as read.
  if (message.status === "new") {
    await supabase.from("contact_messages").update({ status: "read", handled_by: session.userId }).eq("id", id);
    message.status = "read";
  }
  return (
    <>
      <PageHeader
        back={{ href: "/admin/messages", label: "All messages" }}
        title={message.subject}
        description={<>Received {formatDateTime(message.created_at)} <StatusBadge status={message.status} /></>}
        actions={
          <>
            <a href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`} className="inline-flex h-9 items-center rounded-sm bg-forest-800 px-4 text-sm font-semibold text-fibre-50 hover:bg-forest-900">
              Reply by email
            </a>
            <ActionButton
              action={deleteMessage.bind(null, message.id)}
              variant="danger"
              redirectTo="/admin/messages"
              successMessage="Message deleted"
              confirm={{ title: "Delete this message?", body: "The message will be permanently deleted.", confirmLabel: "Delete", danger: true }}
            >
              Delete
            </ActionButton>
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Message" className="lg:col-span-2">
          <DefinitionList
            items={[
              { label: "From", value: message.full_name },
              { label: "Email", value: message.email },
              { label: "Phone", value: message.phone },
              { label: "Language", value: message.locale?.toUpperCase() },
            ]}
          />
          <p className="mt-6 whitespace-pre-wrap">{message.message}</p>
        </Panel>
        <Panel title="Handling">
          <MessageForm id={message.id} status={message.status} notes={message.internal_notes} />
          {message.replied_at ? <p className="mt-4 text-xs text-ink-500">Marked replied {formatDateTime(message.replied_at)}</p> : null}
        </Panel>
      </div>
    </>
  );
}
