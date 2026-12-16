import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, FileText } from "lucide-react";
import { ActionButton } from "@/components/admin/action-button";
import { ApplicationForm } from "@/components/admin/recruitment-forms";
import { DefinitionList, PageHeader, Panel, StatusBadge } from "@/components/admin/ui";
import { deleteApplication } from "@/lib/actions/admin/recruitment";
import { formatBytes, formatDateTime, humanize } from "@/lib/admin/format";
import { requireStaff } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Application" };

export default async function ApplicationPage({ params }: PageProps<"/admin/applications/[id]">) {
  await requireStaff("recruitment");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createSupabaseServerClient();
  const { data: application } = await supabase
    .from("job_applications")
    .select("*, job_openings(id, slug, job_opening_translations(locale, title)), job_application_files(id, kind, original_name, mime_type, size_bytes, created_at)")
    .eq("id", id)
    .maybeSingle();
  if (!application) notFound();
  const opening = application.job_openings;
  const title = opening?.job_opening_translations.find((tr) => tr.locale === "en")?.title ?? opening?.slug ?? "Unknown position";

  return (
    <>
      <PageHeader
        back={{ href: "/admin/applications", label: "All applications" }}
        title={application.full_name}
        description={
          <>
            {application.reference} · {title} · received {formatDateTime(application.created_at)} <StatusBadge status={application.status} />
          </>
        }
        actions={
          <>
            <a href={`mailto:${application.email}?subject=${encodeURIComponent(`Your application ${application.reference}`)}`} className="inline-flex h-9 items-center rounded-sm bg-forest-800 px-4 text-sm font-semibold text-fibre-50 hover:bg-forest-900">
              Email applicant
            </a>
            <ActionButton
              action={deleteApplication.bind(null, application.id)}
              variant="danger"
              redirectTo="/admin/applications"
              successMessage="Application deleted"
              confirm={{ title: "Delete this application?", body: "The application and all uploaded documents will be permanently deleted. Use this for erasure requests or when the retention period has ended.", confirmLabel: "Delete permanently", danger: true }}
            >
              Delete
            </ActionButton>
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Panel title="Applicant">
            <DefinitionList
              items={[
                { label: "Email", value: application.email },
                { label: "Phone", value: application.phone },
                { label: "Location", value: application.location },
                { label: "LinkedIn", value: application.linkedin_url ? <a className="text-forest-700 underline" href={application.linkedin_url} rel="noreferrer noopener" target="_blank">{application.linkedin_url}</a> : null },
                { label: "Portfolio", value: application.portfolio_url ? <a className="text-forest-700 underline" href={application.portfolio_url} rel="noreferrer noopener" target="_blank">{application.portfolio_url}</a> : null },
                { label: "Position", value: opening ? <Link className="text-forest-700 underline" href={`/admin/content/jobs/${opening.id}`}>{title}</Link> : title },
                { label: "Language", value: application.locale?.toUpperCase() },
              ]}
            />
          </Panel>
          <Panel title="Cover letter">
            {application.cover_letter ? <p className="whitespace-pre-wrap">{application.cover_letter}</p> : <p className="text-sm text-ink-600">No cover letter was written in the form.</p>}
          </Panel>
          <Panel title="Documents">
            {application.job_application_files.length ? (
              <ul className="divide-y divide-ink-900/8">
                {application.job_application_files.map((file) => (
                  <li key={file.id} className="flex flex-wrap items-center gap-3 py-3">
                    <FileText className="size-5 text-ink-500" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{file.original_name}</p>
                      <p className="text-xs text-ink-500">{humanize(file.kind)} · {formatBytes(file.size_bytes)}</p>
                    </div>
                    {file.mime_type === "application/pdf" ? (
                      <a href={`/admin/files/${file.id}`} target="_blank" rel="noreferrer" className="text-sm font-semibold text-forest-700 hover:underline">
                        Open
                      </a>
                    ) : null}
                    <a href={`/admin/files/${file.id}?download=1`} className="inline-flex items-center gap-1 text-sm font-semibold text-forest-700 hover:underline">
                      <Download className="size-4" aria-hidden="true" /> Download
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-ink-600">No documents were uploaded.</p>
            )}
            <p className="mt-3 text-xs text-ink-500">Links are valid for one minute and every access is recorded in the activity log.</p>
          </Panel>
        </div>
        <Panel title="Review">
          <ApplicationForm id={application.id} status={application.status} notes={application.reviewer_notes} />
          <p className="mt-4 text-xs text-ink-500">Changing the status does not email the applicant. Contact them directly when you have a decision.</p>
        </Panel>
      </div>
    </>
  );
}
