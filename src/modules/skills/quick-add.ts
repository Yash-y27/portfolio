import { slugify } from "@/lib/slug";

/**
 * A slug for a skill name that keeps symbol-only names apart:
 * "C#" -> "c-sharp", "C++" -> "c-plus-plus", ".NET" -> "dot-net".
 */
export function skillSlug(name: string): string {
  const spelled = name.trim().replace(/^\./, "dot ").replace(/#/g, " sharp ").replace(/\+/g, " plus ");
  return slugify(spelled) || "skill";
}

/** The first slug not in `taken`: "java", then "java-2", "java-3", ... */
export function uniqueSlug(base: string, taken: ReadonlySet<string>): string {
  if (!taken.has(base)) return base;
  for (let n = 2; ; n++) {
    const candidate = `${base.slice(0, 75)}-${n}`;
    if (!taken.has(candidate)) return candidate;
  }
}

/** Case- and space-insensitive name match, so "java " finds "Java". */
export function sameSkillName(a: string, b: string): boolean {
  const norm = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();
  return norm(a) === norm(b);
}
