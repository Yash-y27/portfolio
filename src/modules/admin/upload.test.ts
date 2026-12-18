import { describe, expect, it } from "vitest";
import { IMAGE_EXTENSIONS, PDF_EXTENSIONS, storagePath } from "./fields";
import { buildUploadPath, validateUpload } from "./upload";

describe("validateUpload", () => {
  it("accepts allowed images and PDFs within the limits", () => {
    expect(validateUpload({ type: "image/png", size: 1000 }, "media")).toBeNull();
    expect(validateUpload({ type: "application/pdf", size: 9 * 1024 * 1024 }, "documents")).toBeNull();
  });

  it("rejects the wrong type, oversize and empty files", () => {
    expect(validateUpload({ type: "image/svg+xml", size: 10 }, "media")).toMatch(/Use a JPG/);
    expect(validateUpload({ type: "application/pdf", size: 10 }, "media")).toMatch(/Use a JPG/);
    expect(validateUpload({ type: "image/png", size: 6 * 1024 * 1024 }, "media")).toMatch(/too large/);
    expect(validateUpload({ type: "image/png", size: 0 }, "media")).toMatch(/empty/);
  });
});

describe("buildUploadPath", () => {
  const uuid = "123e4567-e89b-42d3-a456-426614174000";

  it("names files by a random id, never the original name", () => {
    expect(buildUploadPath("projects", "image/jpeg", uuid)).toBe(`projects/${uuid}.jpg`);
    expect(buildUploadPath("resume", "application/pdf", uuid)).toBe(`resume/${uuid}.pdf`);
  });

  it("produces paths the server-side schema accepts", () => {
    expect(
      storagePath("projects", IMAGE_EXTENSIONS).parse(buildUploadPath("projects", "image/webp")),
    ).toMatch(/^projects\//);
    expect(storagePath("resume", PDF_EXTENSIONS).parse(buildUploadPath("resume", "application/pdf"))).toMatch(
      /\.pdf$/,
    );
  });

  it("refuses unknown types", () => {
    expect(() => buildUploadPath("x", "text/html", uuid)).toThrow();
  });
});

describe("storagePath (security)", () => {
  const schema = storagePath("projects", IMAGE_EXTENSIONS);
  it.each([
    "../secrets/file.png",
    "projects/../../etc/passwd",
    "other/123e4567-e89b-42d3-a456-426614174000.png",
    "projects/123e4567-e89b-42d3-a456-426614174000.html",
    "projects/name.png",
    "https://evil.example/x.png",
  ])("rejects %s", (value) => {
    expect(schema.safeParse(value).success).toBe(false);
  });

  it("turns an empty value into null", () => {
    expect(schema.parse("")).toBeNull();
  });
});
