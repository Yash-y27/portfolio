import "server-only";
import { z } from "zod";

/**
 * Server-only secrets. Importing this file from a Client Component fails the
 * build, so these values can never reach the browser.
 *
 * SUPABASE_SECRET_KEY is deliberately absent: the app never uses it. Only seed
 * scripts and integration tests read it, directly from process.env.
 */
const serverEnvSchema = z.object({
  CONTACT_IP_SALT: z.string().min(32, "CONTACT_IP_SALT must be at least 32 characters"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function parseServerEnv(source: Record<string, string | undefined>): ServerEnv {
  const result = serverEnvSchema.safeParse(source);
  if (!result.success) {
    const names = result.error.issues.map((issue) => issue.path.join(".")).join(", ");
    throw new Error(`Invalid or missing server environment variables: ${names}`);
  }
  return result.data;
}

let cached: ServerEnv | undefined;

export function serverEnv(): ServerEnv {
  cached ??= parseServerEnv({ CONTACT_IP_SALT: process.env.CONTACT_IP_SALT });
  return cached;
}
