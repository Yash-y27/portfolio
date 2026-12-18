/**
 * Keeps letters, digits and a few safe characters, so a search term cannot change
 * the PostgREST filter syntax (commas, parentheses, quotes and wildcards are removed).
 */
export function sanitizeSearch(q: string | undefined | null): string {
  return (q ?? "")
    .replace(/[^\p{L}\p{N} @._-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}
