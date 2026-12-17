import { z } from "zod";
import { optionalText, requiredText } from "@/modules/admin/fields";

export const sectionUpdateSchema = z.object({
  id: z.guid(),
  display_name: requiredText(80),
  heading: optionalText(120),
  subheading: optionalText(300),
  is_enabled: z.boolean(),
  /** Section settings as JSON text; checked against the section's own schema on the server. */
  config: z.string().max(10_000, "Settings are too long."),
});
export type SectionUpdateInput = z.input<typeof sectionUpdateSchema>;

/** Parses settings JSON into a plain object, or returns an error message. */
export function parseConfigJson(
  text: string,
): { ok: true; value: Record<string, unknown> } | { ok: false; error: string } {
  const trimmed = text.trim();
  if (!trimmed) return { ok: true, value: {} };
  try {
    const value: unknown = JSON.parse(trimmed);
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      return { ok: false, error: 'Settings must be a JSON object, like {"limit": 6}.' };
    }
    return { ok: true, value: value as Record<string, unknown> };
  } catch {
    return { ok: false, error: "Settings are not valid JSON." };
  }
}

/** A readable default name for a section key: "certifications" -> "Certifications". */
export function defaultSectionName(key: string): string {
  return key.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}
