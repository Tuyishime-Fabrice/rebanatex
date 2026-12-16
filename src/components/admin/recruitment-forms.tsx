"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, Select, Textarea } from "@/components/ui/form-controls";
import { updateApplication } from "@/lib/actions/admin/recruitment";
import { humanize } from "@/lib/admin/format";
import { Constants } from "@/lib/supabase/database.types";

export function ApplicationForm({ id, status, notes }: { id: string; status: string; notes: string | null }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <form method="post"
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(async () => {
          setError(null);
          const result = await updateApplication({ id, status: data.get("status"), reviewerNotes: data.get("reviewerNotes") ?? "" });
          if (!result.ok) {
            setError(result.error);
            toast.error(result.error);
            return;
          }
          toast.success("Application updated");
          router.refresh();
        });
      }}
    >
      <Field label="Status">
        {(p) => (
          <Select {...p} name="status" defaultValue={status}>
            {Constants.public.Enums.application_status.map((value) => (
              <option key={value} value={value}>
                {humanize(value)}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field label="Reviewer notes" hint="Visible to recruiters only.">
        {(p) => <Textarea {...p} name="reviewerNotes" rows={6} defaultValue={notes ?? ""} maxLength={8000} />}
      </Field>
      {error ? <p role="alert" className="text-sm text-danger-700">{error}</p> : null}
      <Button type="submit" size="sm" loading={pending}>
        Save review
      </Button>
    </form>
  );
}
