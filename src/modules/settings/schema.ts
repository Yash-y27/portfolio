import { z } from "zod";

export const socialLinkSchema = z.object({
  label: z.string().trim().min(1).max(40),
  url: z.url({ protocol: /^https$/ }).max(500),
});

/** Parses the stored JSON, dropping malformed entries instead of failing the page. */
export function parseSocialLinks(value: unknown): z.infer<typeof socialLinkSchema>[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    const parsed = socialLinkSchema.safeParse(item);
    return parsed.success ? [parsed.data] : [];
  });
}
