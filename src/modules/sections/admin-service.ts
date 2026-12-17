import "server-only";
import { requireAdmin, type AdminContext } from "@/lib/auth";
import { mapDbError } from "@/lib/db-errors";
import { ConflictError, NotFoundError, ValidationError } from "@/lib/errors";
import { defaultSectionName, parseConfigJson, sectionUpdateSchema } from "./admin-schema";
import { sectionRegistry } from "./registry";
import * as repo from "./repository";
import type { SiteSectionRow } from "./types";

type RegistryKey = keyof typeof sectionRegistry;

function isRegistered(key: string): key is RegistryKey {
  return Object.hasOwn(sectionRegistry, key);
}

export type AdminSection = SiteSectionRow & { registered: boolean; adminHref: string | null };

export async function listSectionsForAdmin(): Promise<{ sections: AdminSection[]; available: string[] }> {
  const { supabase } = await requireAdmin();
  const rows = await repo.findAllSections(supabase);
  const used = new Set(rows.map((r) => r.key));
  return {
    sections: rows.map((row) => ({
      ...row,
      registered: isRegistered(row.key),
      adminHref: isRegistered(row.key) ? (sectionRegistry[row.key].adminHref ?? null) : null,
    })),
    available: Object.keys(sectionRegistry).filter((key) => !used.has(key)),
  };
}

export async function updateSection(ctx: AdminContext, rawInput: unknown): Promise<void> {
  const input = sectionUpdateSchema.parse(rawInput);
  const config = parseConfigJson(input.config);
  if (!config.ok) throw new ValidationError(config.error);

  const rows = await repo.findAllSections(ctx.supabase);
  const row = rows.find((r) => r.id === input.id);
  if (!row) throw new NotFoundError();
  // Settings must satisfy the section's own schema, so a typo cannot break the homepage.
  if (isRegistered(row.key)) {
    const checked = sectionRegistry[row.key].configSchema.safeParse(config.value);
    if (!checked.success) {
      throw new ValidationError(
        `These settings are not valid for this section: ${checked.error.issues[0]?.message ?? ""}`,
      );
    }
  }
  try {
    await repo.updateSectionRow(ctx.supabase, input.id, {
      display_name: input.display_name,
      heading: input.heading,
      subheading: input.subheading,
      is_enabled: input.is_enabled,
      config: config.value as SiteSectionRow["config"],
    });
  } catch (error) {
    throw mapDbError(error);
  }
}

export async function setSectionEnabled(ctx: AdminContext, id: string, enabled: boolean): Promise<void> {
  try {
    if (!(await repo.updateSectionRow(ctx.supabase, id, { is_enabled: enabled }))) throw new NotFoundError();
  } catch (error) {
    throw mapDbError(error);
  }
}

export async function reorderSections(ctx: AdminContext, ids: string[]): Promise<void> {
  try {
    await repo.reorderSectionRows(ctx.supabase, ids);
  } catch (error) {
    const mapped = mapDbError(error);
    if (mapped === error && (error as { code?: string }).code === "22023") {
      throw new ConflictError("The list changed in another tab. Reload and try again.");
    }
    throw mapped;
  }
}

/** Adds a section type that exists in code but not yet on the homepage (disabled at first). */
export async function addSection(ctx: AdminContext, key: string): Promise<void> {
  if (!isRegistered(key)) throw new NotFoundError("That section type does not exist.");
  const rows = await repo.findAllSections(ctx.supabase);
  if (rows.some((r) => r.key === key)) throw new ConflictError("That section is already on the homepage.");
  const order = rows.reduce((max, r) => Math.max(max, r.display_order), -1) + 1;
  try {
    await repo.insertSectionRow(ctx.supabase, {
      key,
      display_name: defaultSectionName(key),
      display_order: order,
      is_enabled: false,
    });
  } catch (error) {
    throw mapDbError(error);
  }
}

export async function removeSection(ctx: AdminContext, id: string): Promise<void> {
  const rows = await repo.findAllSections(ctx.supabase);
  const remaining = rows.filter((r) => r.id !== id);
  if (remaining.length === rows.length) throw new NotFoundError();
  try {
    await repo.deleteSectionRow(ctx.supabase, id);
    // Keep positions 0..n-1 so later reorders stay simple.
    if (remaining.length)
      await repo.reorderSectionRows(
        ctx.supabase,
        remaining.map((r) => r.id),
      );
  } catch (error) {
    throw mapDbError(error);
  }
}
