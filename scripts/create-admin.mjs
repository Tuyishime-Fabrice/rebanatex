#!/usr/bin/env node
/**
 * Creates (or promotes) a staff account and grants it a dashboard role.
 * Uses the service-role key, so run it only from a trusted machine.
 *
 *   node scripts/create-admin.mjs --email you@example.com --name "Your Name" [--role super_admin] [--env .env.local]
 *
 * A temporary password is generated and printed once; the user should change
 * it after signing in (Profile → Change password). If ADMIN_PASSWORD is set
 * (for example from a CI secret), it is used instead and never printed, so the
 * script is safe to run where logs are public.
 */
import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const args = Object.fromEntries(
  process.argv.slice(2).reduce((pairs, value, index, all) => {
    if (value.startsWith("--")) pairs.push([value.slice(2), all[index + 1] && !all[index + 1].startsWith("--") ? all[index + 1] : "true"]);
    return pairs;
  }, []),
);

const envFile = args.env ?? ".env.local";
if (existsSync(envFile)) process.loadEnvFile(envFile);

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const roles = ["super_admin", "admin", "editor", "hr"];
const role = args.role ?? "super_admin";
const email = args.email?.trim().toLowerCase();

if (!url || !serviceKey) {
  console.error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set (in the environment or --env file).");
  process.exit(1);
}
if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.error("Usage: node scripts/create-admin.mjs --email you@example.com --name \"Your Name\" [--role super_admin|admin|editor|hr]");
  process.exit(1);
}
if (!roles.includes(role)) {
  console.error(`--role must be one of: ${roles.join(", ")}`);
  process.exit(1);
}

const supabase = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

async function findUser(address) {
  for (let page = 1; page < 50; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const match = data.users.find((user) => user.email?.toLowerCase() === address);
    if (match || data.users.length < 200) return match ?? null;
  }
  return null;
}

const providedPassword = process.env.ADMIN_PASSWORD?.trim() || null;
if (providedPassword && providedPassword.length < 12) {
  console.error("ADMIN_PASSWORD must be at least 12 characters.");
  process.exit(1);
}

let user = await findUser(email);
let password = null;
if (!user) {
  password = providedPassword ?? randomBytes(12).toString("base64url");
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: args.name ?? null },
  });
  if (error) {
    console.error("Could not create the user:", error.message);
    process.exit(1);
  }
  user = data.user;
  console.log(`Created user ${email}.`);
} else {
  console.log(`User ${email} already exists; granting role only.`);
}

if (args.name) await supabase.from("profiles").update({ full_name: args.name }).eq("id", user.id);
await supabase.from("profiles").update({ is_active: true }).eq("id", user.id);
const { error: roleError } = await supabase.from("user_roles").upsert({ user_id: user.id, role }, { onConflict: "user_id,role" });
if (roleError) {
  console.error("Could not grant the role:", roleError.message);
  process.exit(1);
}
console.log(`Granted role "${role}".`);
if (password && !providedPassword) console.log(`Temporary password (shown once): ${password}`);
if (password && providedPassword) console.log("Signed-in password: the one set in ADMIN_PASSWORD. Change it after the first sign-in.");
