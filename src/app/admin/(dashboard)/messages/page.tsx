import type { Metadata } from "next";
import Link from "next/link";
import { formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ListToolbar } from "@/modules/admin/components/list-toolbar";
import { AdminPageHeader } from "@/modules/admin/components/page-header";
import { Pagination } from "@/modules/admin/components/pagination";
import { StatusBadge } from "@/modules/admin/components/status-badge";
import { pageParam, param } from "@/modules/admin/page-helpers";
import { listInbox } from "@/modules/messages/service";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  const sp = await searchParams;
  const q = param(sp.q);
  const status = param(sp.status);
  const { rows, total, page, pageCount } = await listInbox({ q, status, page: pageParam(sp.page) });

  return (
    <>
      <AdminPageHeader title="Messages" description="Messages sent through the contact form." />
      <ListToolbar
        action="/admin/messages"
        q={q}
        status={status}
        searchLabel="Search messages"
        statusOptions={[
          { value: "", label: "Inbox" },
          { value: "new", label: "Unread" },
          { value: "read", label: "Read" },
          { value: "archived", label: "Archived" },
        ]}
      />
      {rows.length ? (
        <ul className="divide-y overflow-hidden rounded-2xl border bg-background">
          {rows.map((m) => (
            <li key={m.id}>
              <Link href={`/admin/messages/${m.id}`} className="flex gap-4 px-4 py-3 hover:bg-muted/50">
                <span
                  aria-hidden
                  className={cn(
                    "mt-2 size-2 shrink-0 rounded-full",
                    m.status === "new" ? "bg-brand" : "bg-transparent",
                  )}
                />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className={cn("truncate", m.status === "new" && "font-semibold")}>{m.name}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {formatShortDate(m.created_at)}
                    </span>
                  </span>
                  <span className="block truncate text-sm">{m.subject || "No subject"}</span>
                  <span className="block truncate text-sm text-muted-foreground">{m.message}</span>
                </span>
                <span className="sr-only">
                  <StatusBadge status={m.status} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border border-dashed bg-background px-6 py-14 text-center text-sm text-muted-foreground">
          {q || status ? "No messages match." : "No messages yet."}
        </div>
      )}
      <Pagination
        basePath="/admin/messages"
        page={page}
        pageCount={pageCount}
        total={total}
        params={{ q, status }}
      />
    </>
  );
}
