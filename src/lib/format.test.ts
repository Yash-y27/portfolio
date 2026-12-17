import { describe, expect, it } from "vitest";
import { formatDateRange, formatMonthYear, initials, toParagraphs } from "./format";

describe("format helpers", () => {
  it("formats month and year without shifting the day across time zones", () => {
    expect(formatMonthYear("2019-08-01")).toBe("Aug 2019");
  });

  it.each([
    [["2019-08-01", "2023-05-31", false], "Aug 2019 – May 2023"],
    [["2023-08-01", null, true], "Aug 2023 – Present"],
    [["2023-08-01", null, false], "Aug 2023"],
    [[null, null, false], ""],
  ] as const)("formatDateRange(%j) -> %s", ([start, end, current], expected) => {
    expect(formatDateRange(start, end, current)).toBe(expected);
  });

  it("builds at most two initials", () => {
    expect(initials("ada  lovelace byron")).toBe("AL");
    expect(initials("Cher")).toBe("C");
  });

  it("splits text into paragraphs on blank lines", () => {
    expect(toParagraphs("One\nstill one\n\n  Two  \n\n\n")).toEqual(["One\nstill one", "Two"]);
    expect(toParagraphs(null)).toEqual([]);
  });
});

describe("formatShortDate and formatDateTime", () => {
  it("format ISO timestamps in UTC and ignore bad input", async () => {
    const { formatShortDate, formatDateTime } = await import("./format");
    expect(formatShortDate("2026-03-05T23:30:00Z")).toBe("Mar 5, 2026");
    expect(formatDateTime("2026-03-05T14:05:00Z")).toMatch(/Mar 5, 2026.*14:05/);
    expect(formatShortDate("nope")).toBe("");
    expect(formatDateTime(null)).toBe("");
  });
});
