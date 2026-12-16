"use server";

import { z } from "zod";
import { authorize, logActivity } from "@/lib/admin/guard";
import { describeDbError, type ActionResult } from "@/lib/admin/result";
import { Constants } from "@/lib/supabase/database.types";

const APPLICATION_STATUSES = Constants.public.Enums.application_status;

export async function updateApplication(input: unknown): Promise<ActionResult> {
  const parsed = z
    .object({ id: z.guid(), status: z.enum(APPLICATION_STATUSES), reviewerNotes: z.string().max(8000) })
    .safeParse(input);
  if (!parsed.success) return { ok: false, error: "Notes can be at most 8,000 characters." };
  const auth = await authorize("recruitment");
  if (!auth.ok) return auth;
  const { error } = await auth.supabase
    .from("job_applications")
    .update({ status: parsed.data.status, reviewer_notes: parsed.data.reviewerNotes.trim() || null, reviewed_by: auth.session.userId })
    .eq("id", parsed.data.id);
  if (error) return { ok: false, error: describeDbError(error) };
  await logActivity(auth.supabase, auth.session, {
    action: "application.update",
    entityType: "job_application",
    entityId: parsed.data.id,
    summary: `Set an application to ${parsed.data.status.replace(/_/g, " ")}`,
  });
  return { ok: true };
}

/** Deletes an application and its uploaded documents (e.g. on a data-erasure request). */
export async function deleteApplication(applicationId: string): Promise<ActionResult> {
  if (!z.guid().safeParse(applicationId).success) return { ok: false, error: "Invalid request." };
  const auth = await authorize("recruitment");
  if (!auth.ok) return auth;
  const { data: files, error: filesError } = await auth.supabase.from("job_application_files").select("storage_path").eq("application_id", applicationId);
  if (filesError) return { ok: false, error: describeDbError(filesError) };
  if (files?.length) {
    const { error: storageError } = await auth.supabase.storage.from("job-applications").remove(files.map((file) => file.storage_path));
    if (storageError) return { ok: false, error: `The documents could not be deleted: ${storageError.message}` };
  }
  const { error, count } = await auth.supabase.from("job_applications").delete({ count: "exact" }).eq("id", applicationId);
  if (error) return { ok: false, error: describeDbError(error) };
  if (!count) return { ok: false, error: "The application could not be deleted." };
  await logActivity(auth.supabase, auth.session, { action: "application.delete", entityType: "job_application", entityId: applicationId, summary: "Deleted a job application and its documents" });
  return { ok: true };
}
