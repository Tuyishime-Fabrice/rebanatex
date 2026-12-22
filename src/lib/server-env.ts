import "server-only";
import { z } from "zod";

/**
 * Server-only secrets. Never import this module from client components.
 *
 * Every value is optional, and a malformed one is ignored with a warning that
 * names the variable (never its value) instead of crashing the site: a short
 * IP_HASH_SALT, for example, must not take sign-in down.
 */
/** A setting by its usual names, then under any prefix (Vercel's Storage connection can add one). */
function findEnv(names: string[]): string | undefined {
  for (const name of names) if (process.env[name]?.trim()) return process.env[name];
  for (const name of names) {
    const match = Object.keys(process.env).find((key) => key.endsWith(`_${name}`) && process.env[key]?.trim());
    if (match) return process.env[match];
  }
  return undefined;
}

const fields = {
  // SUPABASE_SECRET_KEY is the newer name some Supabase/Vercel setups use.
  SUPABASE_SERVICE_ROLE_KEY: { schema: z.string().min(20), value: findEnv(["SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SECRET_KEY"]) },
  RESEND_API_KEY: { schema: z.string().min(10), value: process.env.RESEND_API_KEY },
  EMAIL_FROM: { schema: z.string().min(3), value: process.env.EMAIL_FROM },
  NOTIFICATION_EMAIL: { schema: z.string(), value: process.env.NOTIFICATION_EMAIL },
  IP_HASH_SALT: { schema: z.string().min(16), value: process.env.IP_HASH_SALT },
} as const;

type ServerEnv = { -readonly [K in keyof typeof fields]?: string };

function readServerEnv(): ServerEnv {
  const env: ServerEnv = {};
  for (const [name, { schema, value }] of Object.entries(fields) as [keyof typeof fields, (typeof fields)[keyof typeof fields]][]) {
    const trimmed = value?.trim();
    if (!trimmed) continue;
    const parsed = schema.safeParse(trimmed);
    if (parsed.success) env[name] = parsed.data;
    else console.error(`[env] ${name} is set but invalid (${parsed.error.issues[0]?.message ?? "invalid"}); it is ignored.`);
  }
  return env;
}

export const serverEnv = readServerEnv();
