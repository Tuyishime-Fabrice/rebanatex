import { NextResponse, type NextRequest } from "next/server";
import { getStaffSession } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Hands an authorized recruiter a short-lived signed link to an applicant's
 * document. The bucket is private, so the file can never be fetched without
 * going through this check (and the storage RLS policy behind it).
 */
export async function GET(request: NextRequest, { params }: RouteContext<"/admin/files/[fileId]">) {
  const { fileId } = await params;
  const session = await getStaffSession();
  if (!session || !session.isActive) return NextResponse.redirect(new URL(`/admin/login`, request.url));
  if (!can(session.roles, "recruitment")) return new NextResponse("Forbidden", { status: 403, headers: { "Cache-Control": "no-store" } });
  if (!/^[0-9a-f-]{36}$/i.test(fileId)) return new NextResponse("Not found", { status: 404 });

  const supabase = await createSupabaseServerClient();
  const { data: file } = await supabase.from("job_application_files").select("storage_path, original_name, application_id").eq("id", fileId).maybeSingle();
  if (!file) return new NextResponse("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });

  const download = request.nextUrl.searchParams.get("download") === "1";
  const { data, error } = await supabase.storage
    .from("job-applications")
    .createSignedUrl(file.storage_path, 60, download ? { download: file.original_name } : undefined);
  if (error || !data) return new NextResponse("The document could not be opened.", { status: 502, headers: { "Cache-Control": "no-store" } });

  await supabase.from("activity_log").insert({
    actor_id: session.userId,
    action: "application.file_access",
    entity_type: "job_application",
    entity_id: file.application_id,
    summary: "Opened an applicant document",
    metadata: { file_id: fileId },
  });

  return NextResponse.redirect(data.signedUrl, { status: 303, headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
}
