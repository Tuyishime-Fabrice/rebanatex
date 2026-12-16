import "server-only";
import { getServiceClient, isServiceClientConfigured } from "@/lib/supabase/admin";

/**
 * Fixed-window rate limit stored in Postgres (works across serverless
 * instances). Fails open if the database call errors, so an outage of the
 * limiter never locks staff out; the limiter is a brake, not a gate.
 */
export async function rateLimit(key: string, max: number, windowSeconds: number): Promise<boolean> {
  if (!isServiceClientConfigured()) return true;
  const { data, error } = await getServiceClient().rpc("consume_rate_limit", { p_key: key, p_max: max, p_window_seconds: windowSeconds });
  return error ? true : data !== false;
}
