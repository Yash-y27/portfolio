import "server-only";
import { requireAdmin, type AdminContext } from "@/lib/auth";
import { NotFoundError } from "@/lib/errors";
import { sanitizeSearch } from "@/modules/admin/search";
import * as repo from "./repository";
import type { ContactMessage, MessageStatus } from "./types";

export const MESSAGES_PAGE_SIZE = 20;

export function parseMessageStatus(value: unknown): MessageStatus | undefined {
  return value === "new" || value === "read" || value === "archived" ? value : undefined;
}

export async function listInbox(params: { status?: string; q?: string; page?: number }) {
  const { supabase } = await requireAdmin();
  const page = Math.max(1, Math.floor(params.page ?? 1));
  const { rows, total } = await repo.listMessages(supabase, {
    status: parseMessageStatus(params.status),
    q: sanitizeSearch(params.q) || undefined,
    page,
    pageSize: MESSAGES_PAGE_SIZE,
  });
  return { rows, total, page, pageCount: Math.max(1, Math.ceil(total / MESSAGES_PAGE_SIZE)) };
}

export async function getMessage(id: string): Promise<ContactMessage> {
  const { supabase } = await requireAdmin();
  const message = await repo.findMessage(supabase, id);
  if (!message) throw new NotFoundError();
  return message;
}

export async function countUnreadMessages(): Promise<number> {
  const { supabase } = await requireAdmin();
  return repo.countMessages(supabase, "new");
}

export async function listRecentMessages(): Promise<ContactMessage[]> {
  const { supabase } = await requireAdmin();
  return (await repo.listMessages(supabase, { page: 1, pageSize: 5 })).rows;
}

export async function setMessageStatus(ctx: AdminContext, id: string, status: MessageStatus): Promise<void> {
  if (!(await repo.updateMessageStatus(ctx.supabase, id, status))) throw new NotFoundError();
}

export async function removeMessage(ctx: AdminContext, id: string): Promise<void> {
  if (!(await repo.deleteMessage(ctx.supabase, id))) throw new NotFoundError();
}
