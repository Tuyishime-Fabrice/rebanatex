import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";
import { serverEnv } from "@/lib/server-env";

function secret(): string {
  return serverEnv.IP_HASH_SALT ?? serverEnv.SUPABASE_SERVICE_ROLE_KEY ?? "rebanatex-development-only-salt";
}

/** Client IP is never stored: only a salted one-way hash for abuse prevention. */
export async function getRequestMeta(): Promise<{ ipHash: string; userAgent: string | null }> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || h.get("x-real-ip") || "unknown";
  const ipHash = createHash("sha256").update(`${secret()}:${ip}`).digest("hex").slice(0, 40);
  const userAgent = h.get("user-agent")?.slice(0, 400) ?? null;
  return { ipHash, userAgent };
}

export function signToken(value: string): string {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

export function verifyToken(value: string, token: string): boolean {
  const expected = Buffer.from(signToken(value));
  const received = Buffer.from(token);
  return expected.length === received.length && timingSafeEqual(expected, received);
}
