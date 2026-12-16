import { existsSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { FIXTURES_FILE, loadEnv, readUsers, STATE_FILE, type E2EFixtures } from "./support";

export default async function globalTeardown() {
  const service = loadEnv();
  if (existsSync(FIXTURES_FILE)) {
    const fixtures = JSON.parse(readFileSync(FIXTURES_FILE, "utf8")) as E2EFixtures;
    await service.storage.from("job-applications").remove([fixtures.filePath]);
    await service.from("job_applications").delete().eq("id", fixtures.applicationId);
    await service.from("inquiries").delete().eq("id", fixtures.inquiryId);
    rmSync(FIXTURES_FILE);
  }
  if (existsSync(STATE_FILE)) {
    // Activity entries keep the record of what happened; the accounts are removed.
    for (const user of Object.values(readUsers())) await service.auth.admin.deleteUser(user.id);
    rmSync(STATE_FILE);
  }
  // Saved sessions belong to the deleted accounts; remove them too.
  for (const file of readdirSync("test-results").filter((name) => name.startsWith(".auth-"))) rmSync(`test-results/${file}`);
}
