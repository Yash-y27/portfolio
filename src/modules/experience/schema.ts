import { z } from "zod";

export const experienceConfigSchema = z.object({
  limit: z.number().int().min(1).max(30).default(10),
});
export type ExperienceConfig = z.infer<typeof experienceConfigSchema>;

const LABELS: Record<string, string> = {
  full_time: "Full-time",
  part_time: "Part-time",
  contract: "Contract",
  freelance: "Freelance",
  internship: "Internship",
};

export function employmentLabel(type: string): string {
  return LABELS[type] ?? type;
}

/** One bullet per non-empty line; a single line stays a paragraph. */
export function toBullets(text: string | null): string[] {
  return (text ?? "")
    .split("\n")
    .map((line) => line.replace(/^\s*[-•*]\s*/, "").trim())
    .filter(Boolean);
}
