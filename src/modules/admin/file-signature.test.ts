import { describe, expect, it } from "vitest";
import { fileExtension, matchesSignature } from "./file-signature";

const bytes = (...values: (number | string)[]) =>
  new Uint8Array(values.flatMap((v) => (typeof v === "string" ? [...v].map((c) => c.charCodeAt(0)) : [v])));

const png = bytes(0x89, "PNG", 0x0d, 0x0a, 0x1a, 0x0a, 0, 0);
const jpg = bytes(0xff, 0xd8, 0xff, 0xe0);
const webp = bytes("RIFF", 0, 0, 0, 0, "WEBP");
const avif = bytes(0, 0, 0, 0x1c, "ftyp", "mif1", 0, 0, 0, 0, "mif1", "avif", "miaf");
const pdf = bytes("%PDF-1.7");

describe("matchesSignature (security)", () => {
  it.each([
    [png, "png"],
    [jpg, "jpg"],
    [jpg, "jpeg"],
    [webp, "webp"],
    [avif, "avif"],
    [pdf, "pdf"],
  ])("accepts a real file for .%s", (file, ext) => {
    expect(matchesSignature(file, ext)).toBe(true);
  });

  it.each([
    [bytes("<svg onload=alert(1)>"), "png"],
    [bytes("<html><script>"), "jpg"],
    [pdf, "png"],
    [png, "pdf"],
    [bytes("RIFF", 0, 0, 0, 0, "WAVE"), "webp"],
    [bytes(0, 0, 0, 0x14, "ftyp", "isom", 0, 0, 0, 0, "mp41"), "avif"],
    [bytes(), "png"],
    [png, "exe"],
  ])("refuses a disguised or unknown file (%#)", (file, ext) => {
    expect(matchesSignature(file, ext)).toBe(false);
  });

  it("reads the extension", () => {
    expect(fileExtension("projects/abc.PNG")).toBe("png");
  });
});
