import type { z } from "zod";

export type Bucket = "media" | "documents";
export type SelectOption = { value: string; label: string };

/** Load select options from another resource's rows. */
export type OptionsSource = { resource: string; labelColumn: string };

type BaseField = {
  name: string;
  label: string;
  help?: string;
  required?: boolean;
  /** Full width in the two-column form grid. */
  wide?: boolean;
};

export type FieldDef =
  | (BaseField & { kind: "text" | "email" | "url"; placeholder?: string })
  | (BaseField & { kind: "textarea"; rows?: number })
  | (BaseField & { kind: "slug"; from: string })
  | (BaseField & { kind: "number"; min: number; max: number })
  | (BaseField & { kind: "date" })
  | (BaseField & { kind: "checkbox" })
  | (BaseField & { kind: "select"; options?: SelectOption[]; optionsFrom?: OptionsSource })
  | (BaseField & {
      kind: "multiselect";
      optionsFrom: OptionsSource;
      /** Lets the owner type a new option and create it on the spot. */
      quickAdd?: "skills";
      /** Many-to-many links, read from the link table and replaced atomically on save. */
      join: {
        table: "project_skills";
        ownColumn: "project_id";
        otherColumn: "skill_id";
        rpc: "set_project_skills";
      };
    })
  | (BaseField & { kind: "file"; bucket: Bucket; folder: string; accept: string; image: boolean })
  | (BaseField & { kind: "links" })
  | (BaseField & { kind: "status" });

/** Tables the generic admin may write. Messages and sections have their own code. */
export type AdminTable =
  | "skill_categories"
  | "skills"
  | "projects"
  | "education"
  | "experience"
  | "services"
  | "certifications"
  | "testimonials"
  | "profiles"
  | "site_settings";

/**
 * One editable content type. The admin list, form, validation and storage cleanup
 * are all driven by this object; adding a content type means adding one of these.
 */
export type ResourceDef = {
  /** URL segment under /admin, e.g. "skills". */
  key: string;
  table: AdminTable;
  singular: string;
  plural: string;
  description: string;
  /** Validates the form input on the client and again in the Server Action. */
  schema: z.ZodObject;
  fields: FieldDef[];
  /** Columns shown in the list: the title, and an optional second line. */
  display: { title: string; subtitle?: string };
  searchColumns: string[];
  hasStatus: boolean;
  /** Has a display_order column the admin can change with move up and down. */
  orderable: boolean;
  /** Public cache tags to refresh after a change. */
  tags: string[];
  /** One row only (profile, settings): no list, no create, no delete. */
  singleton?: boolean;
};

export type AdminRow = Record<string, unknown> & { id: string };
