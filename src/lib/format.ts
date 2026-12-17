const monthYear = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });

/** "Aug 2019" from an ISO date (YYYY-MM-DD). Dates are formatted in UTC so they never shift a day. */
export function formatMonthYear(isoDate: string): string {
  return monthYear.format(new Date(`${isoDate}T00:00:00Z`));
}

/** "Aug 2019 – May 2023", "Aug 2023 – Present", or just the start. */
export function formatDateRange(start: string | null, end: string | null, isCurrent = false): string {
  if (!start) return "";
  const from = formatMonthYear(start);
  if (isCurrent) return `${from} – Present`;
  if (!end) return from;
  return `${from} – ${formatMonthYear(end)}`;
}

/** Up to two initials for avatar placeholders. */
export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

/** Splits plain text into paragraphs on blank lines. Content is rendered as text, never HTML. */
export function toParagraphs(text: string | null | undefined): string[] {
  if (!text) return [];
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}
