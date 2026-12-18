import type { Bucket } from "./types";

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "application/pdf": "pdf",
};

/** Mirrors the bucket limits in the storage migration, so users get a clear message early. */
export const UPLOAD_RULES: Record<Bucket, { types: string[]; maxBytes: number; label: string }> = {
  media: {
    types: ["image/jpeg", "image/png", "image/webp", "image/avif"],
    maxBytes: 5 * 1024 * 1024,
    label: "JPG, PNG, WebP or AVIF up to 5 MB",
  },
  documents: { types: ["application/pdf"], maxBytes: 10 * 1024 * 1024, label: "PDF up to 10 MB" },
};

export function validateUpload(file: { type: string; size: number }, bucket: Bucket): string | null {
  const rules = UPLOAD_RULES[bucket];
  if (!rules.types.includes(file.type)) return `Use a ${rules.label}.`;
  if (file.size > rules.maxBytes) return `That file is too large. Use a ${rules.label}.`;
  if (file.size === 0) return "That file is empty.";
  return null;
}

/** "<folder>/<random uuid>.<ext>": the name never comes from the user. */
export function buildUploadPath(
  folder: string,
  mimeType: string,
  uuid: string = crypto.randomUUID(),
): string {
  const ext = EXTENSIONS[mimeType];
  if (!ext) throw new Error("Unsupported file type");
  return `${folder}/${uuid}.${ext}`;
}
