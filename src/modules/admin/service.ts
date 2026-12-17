import "server-only";
import { requireAdmin, type AdminContext } from "@/lib/auth";
import { mapDbError } from "@/lib/db-errors";
import { NotFoundError, ValidationError } from "@/lib/errors";
import { fileExtension, matchesSignature } from "./file-signature";
import { replacedFiles, rowToFormValues, type FormValues } from "./form-values";
import { getResource, listCollectionResources } from "./registry";
import * as repo from "./repository";
import type { AdminRow, Bucket, ResourceDef, SelectOption } from "./types";

// Every function here starts with requireAdmin(): pages and actions may call them
// directly, and none of them relies on the proxy or the layout having checked.

export const PAGE_SIZE = 20;

function resourceOrThrow(key: string): ResourceDef {
  const def = getResource(key);
  if (!def) throw new NotFoundError("That content type does not exist.");
  return def;
}

async function run<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    throw mapDbError(error);
  }
}

export async function listResource(
  key: string,
  params: { q?: string; status?: string; page?: number },
): Promise<{ def: ResourceDef; rows: AdminRow[]; total: number; page: number; pageCount: number }> {
  const { supabase } = await requireAdmin();
  const def = resourceOrThrow(key);
  const page = Math.max(1, Math.floor(params.page ?? 1));
  const status = params.status === "draft" || params.status === "published" ? params.status : undefined;
  const { rows, total } = await run(() =>
    repo.listRows(supabase, def, { q: params.q, status, page, pageSize: PAGE_SIZE }),
  );
  return { def, rows, total, page, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

/** Options for select and multi-select fields, keyed by field name. */
async function loadFieldOptions(
  ctx: AdminContext,
  def: ResourceDef,
): Promise<Record<string, SelectOption[]>> {
  const entries = await Promise.all(
    def.fields.map(async (field) => {
      if ((field.kind === "select" || field.kind === "multiselect") && field.optionsFrom) {
        const source = resourceOrThrow(field.optionsFrom.resource);
        const options = await repo.listOptions(ctx.supabase, source.table, field.optionsFrom.labelColumn);
        return [field.name, options] as const;
      }
      if (field.kind === "select") return [field.name, field.options ?? []] as const;
      return null;
    }),
  );
  return Object.fromEntries(entries.filter((e) => e !== null));
}

export type EditorData = {
  def: ResourceDef;
  id: string | null;
  values: FormValues | null;
  options: Record<string, SelectOption[]>;
};

export async function getEditor(key: string, id: string | null): Promise<EditorData> {
  const ctx = await requireAdmin();
  const def = resourceOrThrow(key);
  const options = await run(() => loadFieldOptions(ctx, def));

  if (def.singleton) {
    const row = await run(() => repo.findSingletonRow(ctx.supabase, def));
    return { def, id: row?.id ?? null, values: row ? rowToFormValues(def, row) : null, options };
  }
  if (!id) return { def, id: null, values: null, options };

  const row = await run(() => repo.findRow(ctx.supabase, def, id));
  if (!row) throw new NotFoundError();
  const extra: FormValues = {};
  for (const field of def.fields) {
    if (field.kind === "multiselect")
      extra[field.name] = await run(() => repo.findJoinIds(ctx.supabase, field.join, id));
  }
  return { def, id, values: rowToFormValues(def, row, extra), options };
}

/** Removes files that are no longer referenced. Failures are logged, never shown. */
async function cleanupFiles(ctx: AdminContext, files: { bucket: Bucket; path: string }[]): Promise<void> {
  for (const bucket of ["media", "documents"] as const) {
    const paths = files.filter((f) => f.bucket === bucket).map((f) => f.path);
    try {
      await repo.removeFiles(ctx.supabase, bucket, paths);
    } catch (error) {
      console.error("Storage cleanup failed", error);
    }
  }
}

/**
 * Checks every newly referenced upload: it must exist in its bucket and its first
 * bytes must match its extension. A disguised file is deleted and the save refused.
 */
async function verifyNewFiles(
  ctx: AdminContext,
  def: ResourceDef,
  before: Record<string, unknown> | null,
  values: Record<string, unknown>,
): Promise<void> {
  for (const field of def.fields) {
    if (field.kind !== "file") continue;
    const path = values[field.name];
    if (typeof path !== "string" || !path || (before && before[field.name] === path)) continue;
    const head = await repo.readFileHead(ctx.supabase, field.bucket, path);
    if (!head) throw new ValidationError(`${field.label}: the uploaded file was not found. Upload it again.`);
    if (!matchesSignature(head, fileExtension(path))) {
      await cleanupFiles(ctx, [{ bucket: field.bucket, path }]);
      throw new ValidationError(
        `${field.label}: that file is not a valid ${fileExtension(path).toUpperCase()}.`,
      );
    }
  }
}

/** Validates with the resource schema, writes the row and its links, then tidies up old files. */
export async function saveResource(
  ctx: AdminContext,
  key: string,
  id: string | null,
  rawValues: unknown,
): Promise<{ id: string; def: ResourceDef }> {
  const def = resourceOrThrow(key);
  const parsed = def.schema.parse(rawValues) as Record<string, unknown>;

  const joinFields = def.fields.filter((f) => f.kind === "multiselect");
  const columns = { ...parsed };
  for (const field of joinFields) delete columns[field.name];

  return run(async () => {
    let before: AdminRow | null = null;
    let saved: AdminRow | null;

    if (def.singleton) {
      before = await repo.findSingletonRow(ctx.supabase, def);
      await verifyNewFiles(ctx, def, before, columns);
      saved = before
        ? await repo.updateRow(ctx.supabase, def, before.id, columns)
        : await repo.insertRow(ctx.supabase, def, columns);
    } else if (id) {
      before = await repo.findRow(ctx.supabase, def, id);
      if (!before) throw new NotFoundError();
      await verifyNewFiles(ctx, def, before, columns);
      saved = await repo.updateRow(ctx.supabase, def, id, columns);
    } else {
      await verifyNewFiles(ctx, def, null, columns);
      const order = def.orderable ? { display_order: await repo.nextDisplayOrder(ctx.supabase, def) } : {};
      saved = await repo.insertRow(ctx.supabase, def, { ...columns, ...order });
    }
    if (!saved) throw new NotFoundError();

    for (const field of joinFields) {
      await repo.replaceProjectSkills(ctx.supabase, saved.id, parsed[field.name] as string[]);
    }
    await cleanupFiles(ctx, replacedFiles(def, before, saved));
    return { id: saved.id, def };
  });
}

export async function deleteResource(ctx: AdminContext, key: string, id: string): Promise<ResourceDef> {
  const def = resourceOrThrow(key);
  if (def.singleton) throw new NotFoundError("This item cannot be deleted.");
  return run(async () => {
    const deleted = await repo.deleteRow(ctx.supabase, def, id);
    if (!deleted) throw new NotFoundError();
    await cleanupFiles(ctx, replacedFiles(def, deleted, null));
    return def;
  });
}

export async function setResourceStatus(
  ctx: AdminContext,
  key: string,
  id: string,
  status: "draft" | "published",
): Promise<ResourceDef> {
  const def = resourceOrThrow(key);
  if (!def.hasStatus) throw new NotFoundError("This item has no status.");
  return run(async () => {
    const updated = await repo.updateRow(ctx.supabase, def, id, { status });
    if (!updated) throw new NotFoundError();
    return def;
  });
}

/** Moves an item one place up or down by renumbering the list 0..n-1. */
export async function moveResource(
  ctx: AdminContext,
  key: string,
  id: string,
  direction: "up" | "down",
): Promise<ResourceDef> {
  const def = resourceOrThrow(key);
  if (!def.orderable) throw new NotFoundError("This list cannot be reordered.");
  return run(async () => {
    const order = await repo.listOrder(ctx.supabase, def);
    const index = order.findIndex((row) => row.id === id);
    if (index === -1) throw new NotFoundError();
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= order.length) return def;
    const ids = order.map((row) => row.id);
    [ids[index], ids[target]] = [ids[target]!, ids[index]!];
    for (const [position, rowId] of ids.entries()) {
      if (order.find((row) => row.id === rowId)?.display_order !== position) {
        await repo.setDisplayOrder(ctx.supabase, def, rowId, position);
      }
    }
    return def;
  });
}

export type OverviewStat = { key: string; label: string; total: number; drafts: number | null };

export async function getOverviewStats(): Promise<OverviewStat[]> {
  const { supabase } = await requireAdmin();
  return run(() =>
    Promise.all(
      listCollectionResources().map(async (def) => ({
        key: def.key,
        label: def.plural,
        total: await repo.countRows(supabase, def.table),
        drafts: def.hasStatus
          ? await repo.countRows(supabase, def.table, { column: "status", value: "draft" })
          : null,
      })),
    ),
  );
}
