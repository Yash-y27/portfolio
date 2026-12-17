import type { TypedSupabaseClient } from "@/lib/supabase/types";
import type { ContactMessage, MessageStatus } from "./types";

const COLUMNS = "id, name, email, subject, message, status, read_at, created_at, updated_at";

export async function listMessages(
  client: TypedSupabaseClient,
  params: { status?: MessageStatus; q?: string; page: number; pageSize: number },
): Promise<{ rows: ContactMessage[]; total: number }> {
  const from = (params.page - 1) * params.pageSize;
  let query = client.from("contact_messages").select(COLUMNS, { count: "exact" });
  if (params.status) query = query.eq("status", params.status);
  else query = query.neq("status", "archived");
  if (params.q)
    query = query.or(`name.ilike.*${params.q}*,email.ilike.*${params.q}*,subject.ilike.*${params.q}*`);
  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(from, from + params.pageSize - 1);
  if (error) throw error;
  return { rows: data, total: count ?? 0 };
}

export async function findMessage(client: TypedSupabaseClient, id: string): Promise<ContactMessage | null> {
  const { data, error } = await client.from("contact_messages").select(COLUMNS).eq("id", id).maybeSingle();
  if (error) throw error;
  return data;
}

export async function updateMessageStatus(
  client: TypedSupabaseClient,
  id: string,
  status: MessageStatus,
): Promise<boolean> {
  const { data, error } = await client
    .from("contact_messages")
    .update({ status, read_at: status === "new" ? null : new Date().toISOString() })
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

export async function deleteMessage(client: TypedSupabaseClient, id: string): Promise<boolean> {
  const { data, error } = await client
    .from("contact_messages")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

export async function countMessages(client: TypedSupabaseClient, status: MessageStatus): Promise<number> {
  const { count, error } = await client
    .from("contact_messages")
    .select("id", { count: "exact", head: true })
    .eq("status", status);
  if (error) throw error;
  return count ?? 0;
}
