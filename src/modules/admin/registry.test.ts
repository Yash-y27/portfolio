import { describe, expect, it } from "vitest";
import { emptyFormValues } from "./form-values";
import { getResource, RESOURCES } from "./registry";

describe("admin resource registry", () => {
  it("has unique keys and tables", () => {
    expect(new Set(RESOURCES.map((r) => r.key)).size).toBe(RESOURCES.length);
    expect(new Set(RESOURCES.map((r) => r.table)).size).toBe(RESOURCES.length);
  });

  it.each(RESOURCES.map((r) => [r.key, r] as const))("%s: fields, schema and display agree", (_key, def) => {
    const shape = Object.keys(def.schema.shape);
    const fields = def.fields.map((f) => f.name);
    // Every form field is validated, and nothing is validated that the form cannot send.
    expect([...fields].sort()).toEqual([...shape].sort());
    expect(new Set(fields).size).toBe(fields.length);
    expect(shape).toContain(def.display.title);
    expect(def.hasStatus).toBe(fields.includes("status"));
    for (const field of def.fields) {
      if ((field.kind === "select" || field.kind === "multiselect") && field.optionsFrom) {
        expect(getResource(field.optionsFrom.resource), `${field.name} options`).toBeDefined();
      }
      if (field.kind === "slug") expect(fields).toContain(field.from);
    }
  });

  it.each(RESOURCES.map((r) => [r.key, r] as const))(
    "%s: an empty form fails only on required fields",
    (_key, def) => {
      const result = def.schema.safeParse(emptyFormValues(def));
      const required = def.fields.filter((f) => f.required).map((f) => f.name);
      if (required.length === 0) {
        expect(result.success).toBe(true);
      } else {
        expect(result.success).toBe(false);
        const failing = new Set(result.error?.issues.map((i) => String(i.path[0])));
        for (const name of failing) expect(required).toContain(name);
      }
    },
  );
});
