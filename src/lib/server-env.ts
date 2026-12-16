import "server-only";
import { z } from "zod";

/** Server-only secrets. Never import this module from client components. */
const serverSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(20).optional(),
  RESEND_API_KEY: z.string().min(10).optional(),
  EMAIL_FROM: z.string().min(3).optional(),
  NOTIFICATION_EMAIL: z.string().optional(),
  IP_HASH_SALT: z.string().min(16).optional(),
  TURNSTILE_SECRET_KEY: z.string().min(10).optional(),
});

const parsed = serverSchema.safeParse({
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || undefined,
  RESEND_API_KEY: process.env.RESEND_API_KEY || undefined,
  EMAIL_FROM: process.env.EMAIL_FROM || undefined,
  NOTIFICATION_EMAIL: process.env.NOTIFICATION_EMAIL || undefined,
  IP_HASH_SALT: process.env.IP_HASH_SALT || undefined,
  TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY || undefined,
});

if (!parsed.success) {
  throw new Error(`Invalid server environment configuration: ${parsed.error.message}`);
}

export const serverEnv = parsed.data;
