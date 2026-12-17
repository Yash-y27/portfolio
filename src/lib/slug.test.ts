import { describe, expect, it } from "vitest";
import { slugify } from "./slug";

describe("slugify", () => {
  it.each([
    ["Hello World", "hello-world"],
    ["  Next.js & Supabase!  ", "next-js-supabase"],
    ["Café Wörld", "cafe-world"],
    ["---", ""],
    ["C++ / C#", "c-c"],
  ])("%s -> %s", (input, expected) => {
    expect(slugify(input)).toBe(expected);
  });

  it("respects the maximum length without a trailing hyphen", () => {
    expect(slugify("abc def", 4)).toBe("abc");
  });
});
