import type { NextConfig } from "next";
import { adminHeaders, securityHeaders } from "./src/lib/security-headers";

const isDev = process.env.NODE_ENV !== "production";
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";

/** Allows next/image to optimize files from the project's public Storage buckets only. */
function storagePattern(url: string): NonNullable<NextConfig["images"]>["remotePatterns"] {
  if (!url) return [];
  const { protocol, hostname, port } = new URL(url);
  return [
    {
      protocol: protocol === "http:" ? "http" : "https",
      hostname,
      port,
      pathname: "/storage/v1/object/public/**",
    },
  ];
}

/**
 * True only for the local Supabase stack (127.0.0.1 / localhost). Next.js refuses to
 * optimize images from local IPs by default (SSRF protection), which hid uploaded
 * photos in local development. Production Supabase is a public https host, so this
 * stays false there.
 */
function isLocalSupabase(url: string): boolean {
  if (!url) return false;
  const { hostname } = new URL(url);
  return hostname === "127.0.0.1" || hostname === "localhost" || hostname === "[::1]";
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    remotePatterns: storagePattern(supabaseUrl),
    dangerouslyAllowLocalIP: isLocalSupabase(supabaseUrl),
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders({ isDev, supabaseUrl }) },
      { source: "/admin/:path*", headers: adminHeaders },
      { source: "/admin", headers: adminHeaders },
    ];
  },
};

export default nextConfig;
