import { NextResponse, type NextRequest } from "next/server";
import { getStaffSession } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const csvCell = (value: string | null) => {
  const text = value ?? "";
  // Quote every cell and neutralise spreadsheet formulas.
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
};

/** CSV of subscribed addresses for import into an email tool (administrators only). */
export async function GET(request: NextRequest) {
  const session = await getStaffSession();
  if (!session || !session.isActive) return NextResponse.redirect(new URL("/admin/login", request.url));
  if (!can(session.roles, "operations")) return new NextResponse("Forbidden", { status: 403 });

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("newsletter_subscribers")
    .select("email, locale, created_at")
    .is("unsubscribed_at", null)
    .order("created_at")
    .limit(50000);
  if (error) return new NextResponse("The list could not be exported.", { status: 500 });

  await supabase.from("activity_log").insert({
    actor_id: session.userId,
    action: "newsletter.export",
    entity_type: "newsletter_subscriber",
    summary: `Exported ${data.length} newsletter addresses`,
  });

  const lines = ["email,language,signed_up", ...data.map((row) => [csvCell(row.email), csvCell(row.locale), csvCell(row.created_at)].join(","))];
  return new NextResponse(`${lines.join("\r\n")}\r\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="rebanatex-newsletter-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
