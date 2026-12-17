import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Enter a valid email address.").max(254),
  password: z.string().min(1, "Enter your password.").max(200),
});
export type LoginInput = z.infer<typeof loginSchema>;

/**
 * Only allow redirects back into the admin area after sign-in. Anything else
 * (other sites, protocol-relative URLs, backslash tricks) falls back to /admin.
 */
export function safeAdminRedirect(next: unknown): string {
  if (typeof next !== "string") return "/admin";
  const inAdmin = next === "/admin" || next.startsWith("/admin/") || next.startsWith("/admin?");
  if (!inAdmin || next.startsWith("/admin/login")) return "/admin";
  if (next.includes("//") || next.includes("\\") || /[\u0000-\u001f]/.test(next)) return "/admin";
  return next;
}
