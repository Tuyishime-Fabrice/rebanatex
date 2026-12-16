"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/form-controls";
import { humanize } from "@/lib/admin/format";
import type { ActionResult } from "@/lib/admin/result";
import {
  addFollowUp,
  addInquiryNote,
  deleteInquiryNote,
  toggleFollowUp,
  updateInquiry,
  updateMessage,
  updateVisit,
} from "@/lib/actions/admin/operations";

function useAction() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const run = (fn: () => Promise<ActionResult>, success?: string, onDone?: () => void) =>
    startTransition(async () => {
      setError(null);
      const result = await fn();
      if (!result.ok) {
        setError(result.error);
        toast.error(result.error);
        return;
      }
      if (success) toast.success(success);
      onDone?.();
      router.refresh();
    });
  return { pending, error, run };
}

export function InquiryStatusForm({ id, status, assignedTo, staff }: { id: string; status: string; assignedTo: string | null; staff: { id: string; name: string }[] }) {
  const { pending, error, run } = useAction();
  return (
    <form method="post"
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        run(
          () =>
            updateInquiry({
              id,
              status: data.get("status"),
              assignedTo: (data.get("assignedTo") as string) || null,
              markContacted: data.get("markContacted") === "on",
            }),
          "Inquiry updated",
        );
      }}
    >
      <Field label="Status">
        {(p) => (
          <Select {...p} name="status" defaultValue={status}>
            {["new", "contacted", "in_progress", "quoted", "completed", "closed"].map((value) => (
              <option key={value} value={value}>
                {humanize(value)}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field label="Assigned to">
        {(p) => (
          <Select {...p} name="assignedTo" defaultValue={assignedTo ?? ""}>
            <option value="">Unassigned</option>
            {staff.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <Checkbox name="markContacted" />
        Record that the customer was contacted today
      </label>
      {error ? <p role="alert" className="text-sm text-danger-700">{error}</p> : null}
      <Button type="submit" size="sm" loading={pending}>
        Save
      </Button>
    </form>
  );
}

export function NoteForm({ inquiryId }: { inquiryId: string }) {
  const { pending, error, run } = useAction();
  const [body, setBody] = useState("");
  return (
    <form method="post"
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        run(() => addInquiryNote({ inquiryId, body }), "Note added", () => setBody(""));
      }}
    >
      <Field label="Add an internal note" error={error ?? undefined}>
        {(p) => <Textarea {...p} rows={3} value={body} onChange={(event) => setBody(event.target.value)} maxLength={4000} />}
      </Field>
      <Button type="submit" size="sm" variant="secondary" loading={pending} disabled={!body.trim()}>
        Add note
      </Button>
    </form>
  );
}

export function DeleteNoteButton({ noteId }: { noteId: string }) {
  const { pending, run } = useAction();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (window.confirm("Delete this note?")) run(() => deleteInquiryNote(noteId), "Note deleted");
      }}
      className="inline-flex items-center gap-1 text-xs text-ink-500 hover:text-danger-700"
    >
      <Trash2 className="size-3.5" aria-hidden="true" /> Delete
    </button>
  );
}

export function FollowUpForm({ inquiryId }: { inquiryId: string }) {
  const { pending, error, run } = useAction();
  return (
    <form method="post"
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        run(() => addFollowUp({ inquiryId, action: data.get("action"), dueOn: data.get("dueOn") }), "Follow-up scheduled", () => form.reset());
      }}
    >
      <Field label="Follow-up action">
        {(p) => <Input {...p} name="action" placeholder="e.g. Send revised quotation" maxLength={300} />}
      </Field>
      <Field label="Due on">
        {(p) => <Input {...p} name="dueOn" type="date" />}
      </Field>
      <Button type="submit" size="sm" variant="secondary" loading={pending} className="justify-self-start">
        Add
      </Button>
      {error ? <p role="alert" className="text-sm text-danger-700">{error}</p> : null}
    </form>
  );
}

export function FollowUpToggle({ id, done }: { id: string; done: boolean }) {
  const { pending, run } = useAction();
  return (
    <button
      type="button"
      disabled={pending}
      aria-pressed={done}
      onClick={() => run(() => toggleFollowUp(id, !done))}
      className={`flex size-6 shrink-0 items-center justify-center rounded-xs border ${done ? "border-forest-700 bg-forest-700 text-fibre-50" : "border-ink-300 bg-white hover:border-ink-900"}`}
    >
      {done ? <Check className="size-4" aria-hidden="true" /> : null}
      <span className="sr-only">{done ? "Mark as not done" : "Mark as done"}</span>
    </button>
  );
}

export function MessageForm({ id, status, notes }: { id: string; status: string; notes: string | null }) {
  const { pending, error, run } = useAction();
  return (
    <form method="post"
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        run(() => updateMessage({ id, status: data.get("status"), internalNotes: data.get("internalNotes") ?? "" }), "Message updated");
      }}
    >
      <Field label="Status">
        {(p) => (
          <Select {...p} name="status" defaultValue={status}>
            {["new", "read", "replied", "archived"].map((value) => (
              <option key={value} value={value}>
                {humanize(value)}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field label="Internal notes" hint="Visible to staff only.">
        {(p) => <Textarea {...p} name="internalNotes" rows={4} defaultValue={notes ?? ""} maxLength={4000} />}
      </Field>
      {error ? <p role="alert" className="text-sm text-danger-700">{error}</p> : null}
      <Button type="submit" size="sm" loading={pending}>
        Save
      </Button>
    </form>
  );
}

export function VisitForm({ id, status, confirmedStart, notes, canEmail }: { id: string; status: string; confirmedStart: string | null; notes: string | null; canEmail: boolean }) {
  const { pending, error, run } = useAction();
  const [next, setNext] = useState(status);
  const needsTime = next === "approved" || next === "rescheduled";
  const notifiable = needsTime || next === "declined";
  return (
    <form method="post"
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        run(
          () =>
            updateVisit({
              id,
              status: data.get("status"),
              confirmedStart: (data.get("confirmedStart") as string) || undefined,
              adminNotes: data.get("adminNotes") ?? "",
              notifyVisitor: data.get("notifyVisitor") === "on",
            }),
          "Visit updated",
        );
      }}
    >
      <Field label="Status">
        {(p) => (
          <Select {...p} name="status" value={next} onChange={(event) => setNext(event.target.value)}>
            {["pending", "approved", "rescheduled", "declined", "completed", "cancelled"].map((value) => (
              <option key={value} value={value}>
                {humanize(value)}
              </option>
            ))}
          </Select>
        )}
      </Field>
      {needsTime ? (
        <Field label="Confirmed date and time (Kigali)" required>
          {(p) => <Input {...p} name="confirmedStart" type="datetime-local" defaultValue={confirmedStart ?? ""} />}
        </Field>
      ) : null}
      <Field label="Internal notes">
        {(p) => <Textarea {...p} name="adminNotes" rows={3} defaultValue={notes ?? ""} maxLength={4000} />}
      </Field>
      {notifiable ? (
        canEmail ? (
          <label className="flex items-center gap-2 text-sm">
            <Checkbox name="notifyVisitor" defaultChecked />
            Email the visitor about this decision
          </label>
        ) : (
          <p className="text-sm text-ink-600">Email is not configured, so the visitor will not be notified automatically. Contact them directly.</p>
        )
      ) : null}
      {error ? <p role="alert" className="text-sm text-danger-700">{error}</p> : null}
      <Button type="submit" size="sm" loading={pending}>
        Save
      </Button>
    </form>
  );
}
