import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { formatDateTime } from "@/lib/format";
import { AdminPageHeader } from "@/modules/admin/components/page-header";
import { StatusBadge } from "@/modules/admin/components/status-badge";
import { isUuid, orNotFound } from "@/modules/admin/page-helpers";
import { MessageActions } from "@/modules/messages/components/message-actions";
import { getMessage } from "@/modules/messages/service";

export const metadata: Metadata = { title: "Message" };

export default async function MessagePage({ params }: PageProps<"/admin/messages/[id]">) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const message = await orNotFound(getMessage(id));
  const replySubject = encodeURIComponent(`Re: ${message.subject || "your message"}`);

  return (
    <>
      <AdminPageHeader
        title={message.subject || "No subject"}
        back={{ href: "/admin/messages", label: "Messages" }}
        actions={<StatusBadge status={message.status} />}
      />
      <article className="rounded-2xl border bg-background">
        <header className="flex flex-col gap-1 border-b p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-medium">{message.name}</p>
            <a
              href={`mailto:${message.email}?subject=${replySubject}`}
              className="text-sm text-brand hover:underline"
            >
              {message.email}
            </a>
          </div>
          <time dateTime={message.created_at} className="text-sm text-muted-foreground">
            {formatDateTime(message.created_at)}
          </time>
        </header>
        {/* Rendered as plain text: visitor input is never interpreted as HTML. */}
        <p className="p-5 text-sm leading-relaxed whitespace-pre-wrap">{message.message}</p>
      </article>
      <div className="mt-6">
        <MessageActions id={message.id} status={message.status} label={`message from ${message.name}`} />
      </div>
    </>
  );
}
