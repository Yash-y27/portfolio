import { createHash } from "node:crypto";

/**
 * Best-effort client IP. Vercel sets x-forwarded-for with the client first. The value is
 * only ever hashed for rate limiting, never stored.
 */
export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded;
  const real = headers.get("x-real-ip")?.trim();
  return real || "unknown";
}

/** Salted SHA-256, hex (64 characters), as submit_contact_message() expects. */
export function hashIp(ip: string, salt: string): string {
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}
