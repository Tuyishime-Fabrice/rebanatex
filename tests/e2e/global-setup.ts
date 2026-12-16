import { mkdirSync } from "node:fs";
import { writeFileSync } from "node:fs";
import { FIXTURES_FILE, loadEnv, PASSWORD, writeUsers, type E2EFixtures, type E2EUsers } from "./support";

/** Creates one staff account per role for the run (local database only). */
export default async function globalSetup() {
  const service = loadEnv();
  mkdirSync("test-results", { recursive: true });
  // Start each run with fresh rate-limit windows (login and form limits).
  await service.from("rate_limits").delete().neq("key", "");
  const stamp = Date.now();
  const roles = { super: "super_admin", admin: "admin", editor: "editor", hr: "hr" } as const;
  const users = {} as E2EUsers;
  for (const [name, role] of Object.entries(roles) as [keyof E2EUsers, string][]) {
    const email = `e2e-${name}-${stamp}@rebanatex.test`;
    const { data, error } = await service.auth.admin.createUser({ email, password: PASSWORD, email_confirm: true, user_metadata: { full_name: `E2E ${name}` } });
    if (error) throw error;
    const { error: roleError } = await service.from("user_roles").insert({ user_id: data.user.id, role });
    if (roleError) throw roleError;
    users[name] = { id: data.user.id, email };
  }
  writeUsers(users);

  // A request of each kind so dashboard tests do not depend on test order.
  const { data: inquiry, error: inquiryError } = await service
    .from("inquiries")
    .insert({ type: "general", full_name: "E2E Fixture", email: "fixture@example.com", message: "Fixture inquiry created by the e2e setup.", consent_given: true })
    .select("id")
    .single();
  if (inquiryError) throw inquiryError;
  const { data: job } = await service.from("job_openings").select("id").eq("status", "open").limit(1).maybeSingle();
  if (!job) throw new Error("E2E setup needs an open job opening (run npm run db:reset to load the seed).");
  const { data: application, error: applicationError } = await service
    .from("job_applications")
    .insert({ job_opening_id: job.id, full_name: "E2E Fixture Applicant", email: `fixture-${stamp}@example.com`, phone: "+250788000000", consent_given: true })
    .select("id")
    .single();
  if (applicationError) throw applicationError;
  const filePath = `applications/${application.id}/0-cv.pdf`;
  const pdf = new Blob(["%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n"], { type: "application/pdf" });
  const { error: uploadError } = await service.storage.from("job-applications").upload(filePath, pdf, { contentType: "application/pdf" });
  if (uploadError) throw uploadError;
  const { error: fileError } = await service
    .from("job_application_files")
    .insert({ application_id: application.id, kind: "cv", storage_path: filePath, original_name: "fixture-cv.pdf", mime_type: "application/pdf", size_bytes: pdf.size });
  if (fileError) throw fileError;
  const fixtures: E2EFixtures = { inquiryId: inquiry.id, applicationId: application.id, filePath };
  writeFileSync(FIXTURES_FILE, JSON.stringify(fixtures));
}
