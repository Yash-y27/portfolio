import type { TypedSupabaseClient } from "@/lib/supabase/types";
import { sanitizeSearch } from "./search";
import type { AdminRow, AdminTable, Bucket, ResourceDef } from "./types";

/*
 * Generic data access for the admin content types. Table names come only from
 * ResourceDef objects in code (never from the request), and every call runs as
 * the signed-in admin, so Row Level Security applies to all of it.
 *
 * supabase-js types each table separately; a generic CRUD layer cannot name the
 * table at compile time, so it uses a loosely typed query builder here. Every
 * value written has already been parsed by the resource's Zod schema.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type LooseBuilder = any;

function from(client: TypedSupabaseClient, table: AdminTable | "project_skills"): LooseBuilder {
  return (client as unknown as { from: (name: string) => LooseBuilder }).from(table);
}

export type ListParams = { q?: string; status?: "draft" | "published"; page: number; pageSize: number };

export async function listRows(
  client: TypedSupabaseClient,
  def: ResourceDef,
  params: ListParams,
): Promise<{ rows: AdminRow[]; total: number }> {
  const fromIndex = (params.page - 1) * params.pageSize;
  let query = from(client, def.table).select("*", { count: "exact" });

  const q = sanitizeSearch(params.q);
  if (q && def.searchColumns.length) {
    query = query.or(def.searchColumns.map((c) => `${c}.ilike.*${q}*`).join(","));
  }
  if (def.hasStatus && params.status) query = query.eq("status", params.status);
  if (def.orderable) query = query.order("display_order", { ascending: true });
  query = query.order("created_at", { ascending: false }).range(fromIndex, fromIndex + params.pageSize - 1);

  const { data, error, count } = await query;
  if (error) throw error;
  return { rows: data as AdminRow[], total: count ?? 0 };
}

export async function findRow(
  client: TypedSupabaseClient,
  def: ResourceDef,
  id: string,
): Promise<AdminRow | null> {
  const { data, error } = await from(client, def.table).select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data as AdminRow | null;
}

export async function findSingletonRow(
  client: TypedSupabaseClient,
  def: ResourceDef,
): Promise<AdminRow | null> {
  const { data, error } = await from(client, def.table).select("*").eq("singleton", true).maybeSingle();
  if (error) throw error;
  return data as AdminRow | null;
}

export async function insertRow(
  client: TypedSupabaseClient,
  def: ResourceDef,
  values: Record<string, unknown>,
): Promise<AdminRow> {
  const { data, error } = await from(client, def.table).insert(values).select("*").single();
  if (error) throw error;
  return data as AdminRow;
}

export async function updateRow(
  client: TypedSupabaseClient,
  def: ResourceDef,
  id: string,
  values: Record<string, unknown>,
): Promise<AdminRow | null> {
  const { data, error } = await from(client, def.table).update(values).eq("id", id).select("*").maybeSingle();
  if (error) throw error;
  return data as AdminRow | null;
}

export async function deleteRow(
  client: TypedSupabaseClient,
  def: ResourceDef,
  id: string,
): Promise<AdminRow | null> {
  const { data, error } = await from(client, def.table).delete().eq("id", id).select("*").maybeSingle();
  if (error) throw error;
  return data as AdminRow | null;
}

export async function nextDisplayOrder(client: TypedSupabaseClient, def: ResourceDef): Promise<number> {
  const { data, error } = await from(client, def.table)
    .select("display_order")
    .order("display_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data ? (data as { display_order: number }).display_order + 1 : 0;
}

export async function listOrder(
  client: TypedSupabaseClient,
  def: ResourceDef,
): Promise<{ id: string; display_order: number }[]> {
  const { data, error } = await from(client, def.table)
    .select("id, display_order")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as { id: string; display_order: number }[];
}

export async function setDisplayOrder(
  client: TypedSupabaseClient,
  def: ResourceDef,
  id: string,
  displayOrder: number,
): Promise<void> {
  const { error } = await from(client, def.table).update({ display_order: displayOrder }).eq("id", id);
  if (error) throw error;
}

export async function listOptions(
  client: TypedSupabaseClient,
  table: AdminTable,
  labelColumn: string,
): Promise<{ value: string; label: string }[]> {
  const { data, error } = await from(client, table)
    .select(`id, ${labelColumn}`)
    .order(labelColumn, { ascending: true });
  if (error) throw error;
  return (data as Record<string, string>[]).map((row) => ({ value: row.id!, label: row[labelColumn]! }));
}

type Join = { table: "project_skills"; ownColumn: string; otherColumn: string };

export async function findJoinIds(client: TypedSupabaseClient, join: Join, ownId: string): Promise<string[]> {
  const { data, error } = await from(client, join.table)
    .select(join.otherColumn)
    .eq(join.ownColumn, ownId)
    .order("display_order", { ascending: true });
  if (error) throw error;
  return (data as Record<string, string>[]).map((row) => row[join.otherColumn]!);
}

/** Replaces the linked ids in one transaction (see set_project_skills), keeping the order given. */
export async function replaceProjectSkills(
  client: TypedSupabaseClient,
  projectId: string,
  skillIds: string[],
): Promise<void> {
  const { error } = await client.rpc("set_project_skills", {
    p_project_id: projectId,
    p_skill_ids: skillIds,
  });
  if (error) throw error;
}

export async function countRows(
  client: TypedSupabaseClient,
  table: AdminTable,
  filter?: { column: string; value: string },
): Promise<number> {
  let query = from(client, table).select("id", { count: "exact", head: true });
  if (filter) query = query.eq(filter.column, filter.value);
  const { count, error } = await query;
  if (error) throw error;
  return count ?? 0;
}

export async function removeFiles(
  client: TypedSupabaseClient,
  bucket: Bucket,
  paths: string[],
): Promise<void> {
  if (!paths.length) return;
  const { error } = await client.storage.from(bucket).remove(paths);
  if (error) throw error;
}

/** The first bytes of a stored file, or null if it does not exist. */
export async function readFileHead(
  client: TypedSupabaseClient,
  bucket: Bucket,
  path: string,
  length = 64,
): Promise<Uint8Array | null> {
  const { data, error } = await client.storage.from(bucket).download(path);
  if (error || !data) return null;
  return new Uint8Array(await data.slice(0, length).arrayBuffer());
}
