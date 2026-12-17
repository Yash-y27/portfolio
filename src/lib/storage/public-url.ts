import { publicEnv } from "@/lib/env";

export type PublicBucket = "media" | "documents";

/**
 * Public URL for a file in one of the public Storage buckets. Tables store object
 * paths, not URLs, so a domain or bucket change needs no data migration.
 */
export function publicFileUrl(bucket: PublicBucket, path: string | null | undefined): string | null {
  if (!path) return null;
  const clean = path.replace(/^\/+/, "");
  if (!clean || clean.includes("..")) return null;
  const encoded = clean.split("/").map(encodeURIComponent).join("/");
  return `${publicEnv().NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/${encoded}`;
}
