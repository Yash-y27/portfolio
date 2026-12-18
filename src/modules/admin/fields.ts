import { z } from "zod";
import { socialLinkSchema } from "@/modules/settings/schema";

// Zod helpers for admin forms. Inputs are the raw strings an HTML form produces;
// outputs are the values written to Postgres (empty optional fields become null).

const tooLong = (max: number) => `Keep this under ${max} characters.`;
const emptyToNull = <T>(value: T | "") => (value === "" ? null : value);

export const requiredText = (max: number) =>
  z.string().trim().min(1, "This field is required.").max(max, tooLong(max));

export const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, tooLong(max))
    .transform((v) => (v === "" ? null : v));

export const optionalEmail = () =>
  z.union([z.literal(""), z.email("Enter a valid email address.").max(254)]).transform(emptyToNull);

const httpsUrl = (max: number) =>
  z.url({ protocol: /^https$/, error: "Use a full link that starts with https://" }).max(max, tooLong(max));

export const optionalHttpsUrl = (max = 500) => z.union([z.literal(""), httpsUrl(max)]).transform(emptyToNull);

export const slug = () =>
  z
    .string()
    .trim()
    .min(1, "This field is required.")
    .max(80, tooLong(80))
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens.");

export const requiredDate = () => z.iso.date("Pick a date.");
export const optionalDate = () => z.union([z.literal(""), z.iso.date("Pick a date.")]).transform(emptyToNull);

export const optionalInt = (min: number, max: number) =>
  z
    .union([
      z.literal(""),
      z.coerce
        .number({ error: "Enter a number." })
        .int("Use a whole number.")
        .min(min, `Use ${min} or more.`)
        .max(max, `Use ${max} or less.`),
    ])
    .transform(emptyToNull);

export const status = () => z.enum(["draft", "published"]);

export const reference = (message = "Choose an option.") => z.guid(message);
export const referenceList = (max = 50) => z.array(z.guid()).max(max);

/**
 * A Storage object path written by the upload field: "<folder>/<uuid>.<ext>".
 * Anything else is refused, so a crafted request cannot point at other files.
 */
export const storagePath = (folder: string, extensions: readonly string[]) => {
  const pattern = new RegExp(
    `^${folder}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.(?:${extensions.join("|")})$`,
  );
  return z.union([z.literal(""), z.string().regex(pattern, "Upload the file again.")]).transform(emptyToNull);
};

export const IMAGE_EXTENSIONS = ["jpg", "png", "webp", "avif"] as const;
export const PDF_EXTENSIONS = ["pdf"] as const;

export const socialLinks = () => z.array(socialLinkSchema).max(12, "Add at most 12 links.");

/** Adds an "end date must not be before start date" check to a form schema. */
export function checkDateRange(
  value: Record<string, unknown>,
  ctx: z.RefinementCtx,
  start: string,
  end: string,
  current?: string,
) {
  const from = value[start];
  const to = value[end];
  if (typeof from === "string" && typeof to === "string" && from && to && to < from) {
    ctx.addIssue({ code: "custom", path: [end], message: "The end date cannot be before the start date." });
  }
  if (current && value[current] === true && to) {
    ctx.addIssue({ code: "custom", path: [end], message: "Leave the end date empty for a current entry." });
  }
}
