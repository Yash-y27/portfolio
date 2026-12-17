import { describe, expect, it } from "vitest";
import { emptyFormValues, replacedFiles, rowToFormValues } from "./form-values";
import { getResource } from "./registry";

const projects = getResource("projects")!;
const certifications = getResource("certifications")!;

describe("form values", () => {
  it("starts a new project as an empty draft", () => {
    const values = emptyFormValues(projects);
    expect(values).toMatchObject({
      title: "",
      is_featured: false,
      skill_ids: [],
      status: "draft",
      cover_image_path: "",
    });
  });

  it("turns a database row into strings, booleans and arrays", () => {
    const values = rowToFormValues(getResource("skills")!, {
      id: "1",
      name: "React",
      slug: "react",
      category_id: "c",
      icon: null,
      proficiency: 4,
      status: "published",
    });
    expect(values).toEqual({
      name: "React",
      slug: "react",
      category_id: "c",
      icon: "",
      proficiency: "4",
      status: "published",
    });
  });

  it("uses extra values for link fields", () => {
    const values = rowToFormValues(
      projects,
      { id: "p", title: "T", is_featured: true },
      { skill_ids: ["a", "b"] },
    );
    expect(values.skill_ids).toEqual(["a", "b"]);
    expect(values.is_featured).toBe(true);
  });

  it("round-trips through the schema", () => {
    const row = {
      id: "x",
      name: "Cert",
      issuer: "Org",
      issue_date: "2024-01-02",
      expiry_date: null,
      credential_id: null,
      credential_url: "https://example.com/v",
      image_path: null,
      document_path: null,
      status: "draft",
    };
    const parsed = certifications.schema.parse(rowToFormValues(certifications, row));
    expect(parsed).toEqual({
      name: "Cert",
      issuer: "Org",
      issue_date: "2024-01-02",
      expiry_date: null,
      credential_id: null,
      credential_url: "https://example.com/v",
      image_path: null,
      document_path: null,
      status: "draft",
    });
  });
});

describe("replacedFiles", () => {
  const before = { image_path: "certifications/a.png", document_path: "certifications/a.pdf" };

  it("lists files whose path changed or was cleared", () => {
    expect(
      replacedFiles(certifications, before, {
        image_path: "certifications/b.png",
        document_path: "certifications/a.pdf",
      }),
    ).toEqual([{ bucket: "media", path: "certifications/a.png" }]);
    expect(replacedFiles(certifications, before, { image_path: null, document_path: null })).toEqual([
      { bucket: "media", path: "certifications/a.png" },
      { bucket: "documents", path: "certifications/a.pdf" },
    ]);
  });

  it("lists every file when the row is deleted, and nothing for a new row", () => {
    expect(replacedFiles(certifications, before, null)).toHaveLength(2);
    expect(replacedFiles(certifications, null, before)).toEqual([]);
  });
});
