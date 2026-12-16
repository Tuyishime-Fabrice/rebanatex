import "server-only";
import { getServiceClient } from "@/lib/supabase/admin";

export type SpamVerdict = "ok" | "spam" | "rateLimited";

const MIN_FILL_MS = 3_000;
const MAX_FORM_AGE_MS = 24 * 60 * 60 * 1000;

/**
 * Layered spam protection for public forms:
 *  1. Honeypot field must be empty.
 *  2. The form must have been open for a few seconds (bots submit instantly).
 *  3. Fixed-window rate limit per hashed IP and form, stored in Postgres.
 */
export async function checkSubmission(params: {
  form: string;
  website?: string | null;
  startedAt: number;
  ipHash: string;
  maxPerWindow: number;
  windowSeconds: number;
}): Promise<SpamVerdict> {
  if (params.website) return "spam";
  const elapsed = Date.now() - params.startedAt;
  if (!Number.isFinite(elapsed) || elapsed < MIN_FILL_MS || elapsed > MAX_FORM_AGE_MS) return "spam";

  const supabase = getServiceClient();
  const { data, error } = await supabase.rpc("consume_rate_limit", {
    p_key: `${params.form}:${params.ipHash}`,
    p_max: params.maxPerWindow,
    p_window_seconds: params.windowSeconds,
  });
  if (error) {
    // Fail closed would block legitimate visitors during an outage of the
    // limiter only; the insert itself would fail too, so log and continue.
    console.error(`[spam] rate limit check failed: ${error.message}`);
    return "ok";
  }
  return data === false ? "rateLimited" : "ok";
}
