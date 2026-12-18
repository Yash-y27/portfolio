/**
 * HTTP security headers for every response, built from config so they can be
 * unit tested. Used by next.config.ts.
 *
 * Why scripts still allow 'unsafe-inline': the site uses Partial Prerendering
 * (Cache Components). A nonce-based CSP needs every page rendered per request,
 * which turns PPR off, and Next.js inlines its own bootstrap scripts. The other
 * directives stay strict, and no user content is ever rendered as HTML.
 * See node_modules/next/dist/docs/app/guides/content-security-policy.md.
 */
export type HeaderOptions = {
  isDev: boolean;
  /** The Supabase project URL: images, files and the Auth API live there. */
  supabaseUrl: string;
};

export type Header = { key: string; value: string };

export function contentSecurityPolicy({ isDev, supabaseUrl }: HeaderOptions): string {
  const supabase = supabaseUrl ? ` ${new URL(supabaseUrl).origin}` : "";
  const directives = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob:${supabase}`,
    "font-src 'self'",
    `connect-src 'self'${supabase}`,
    "media-src 'self'",
    "manifest-src 'self'",
    "worker-src 'self'",
    "frame-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ];
  // Only when the site's own backend is HTTPS: local Supabase runs on plain http.
  if (!isDev && supabaseUrl.startsWith("https:")) directives.push("upgrade-insecure-requests");
  return directives.join("; ");
}

export function securityHeaders(options: HeaderOptions): Header[] {
  return [
    { key: "Content-Security-Policy", value: contentSecurityPolicy(options) },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
    },
    { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
    { key: "X-DNS-Prefetch-Control", value: "off" },
  ];
}

/**
 * Extra header for the admin area: never indexed. (Admin pages read cookies, so
 * Next.js already sends them with a private, no-store Cache-Control.)
 */
export const adminHeaders: Header[] = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
