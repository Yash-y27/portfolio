import type { AdminRow, FieldDef, ResourceDef } from "./types";

export type FormValues = Record<string, unknown>;

function emptyValue(field: FieldDef): unknown {
  switch (field.kind) {
    case "checkbox":
      return false;
    case "multiselect":
    case "links":
      return [];
    case "status":
      return "draft";
    case "select":
      return field.options?.length && field.required ? field.options[0]!.value : "";
    default:
      return "";
  }
}

/** Values for a new, empty form. */
export function emptyFormValues(def: ResourceDef): FormValues {
  return Object.fromEntries(def.fields.map((f) => [f.name, emptyValue(f)]));
}

/**
 * Turns a database row into form input values: null becomes "", numbers become
 * strings, so every input is controlled and the schema sees what a form sends.
 */
export function rowToFormValues(def: ResourceDef, row: AdminRow, extra: FormValues = {}): FormValues {
  const values: FormValues = {};
  for (const field of def.fields) {
    const raw = field.name in extra ? extra[field.name] : row[field.name];
    if (field.kind === "checkbox") values[field.name] = raw === true;
    else if (field.kind === "multiselect" || field.kind === "links")
      values[field.name] = Array.isArray(raw) ? raw : [];
    else if (field.kind === "status") values[field.name] = raw === "published" ? "published" : "draft";
    else if (raw === null || raw === undefined) values[field.name] = "";
    else values[field.name] = String(raw);
  }
  return values;
}

/** File fields whose stored path changed between two rows (old paths to delete). */
export function replacedFiles(
  def: ResourceDef,
  before: Record<string, unknown> | null,
  after: Record<string, unknown> | null,
): { bucket: "media" | "documents"; path: string }[] {
  if (!before) return [];
  return def.fields.flatMap((field) => {
    if (field.kind !== "file") return [];
    const old = before[field.name];
    const next = after ? after[field.name] : null;
    return typeof old === "string" && old && old !== next ? [{ bucket: field.bucket, path: old }] : [];
  });
}
