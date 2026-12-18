import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Inbox } from "lucide-react";
import { formatShortDate } from "@/lib/format";
import { AdminPageHeader } from "@/modules/admin/components/page-header";
import { getOverviewStats } from "@/modules/admin/service";
import { countUnreadMessages, listRecentMessages } from "@/modules/messages/service";

export const metadata: Metadata = { title: "Overview" };

export default async function OverviewPage() {
  const [stats, unread, recent] = await Promise.all([
    getOverviewStats(),
    countUnreadMessages(),
    listRecentMessages(),
  ]);
  const drafts = stats.reduce((sum, s) => sum + (s.drafts ?? 0), 0);

  return (
    <>
      <AdminPageHeader title="Overview" description="Your portfolio content at a glance." />

      <section aria-labelledby="summary" className="mb-8 grid gap-4 sm:grid-cols-3">
        <h2 id="summary" className="sr-only">
          Summary
        </h2>
        <Link
          href="/admin/messages?status=new"
          className="rounded-2xl border bg-background p-5 hover:border-brand"
        >
          <p className="text-sm text-muted-foreground">Unread messages</p>
          <p className="mt-1 text-3xl font-semibold">{unread}</p>
        </Link>
        <div className="rounded-2xl border bg-background p-5">
          <p className="text-sm text-muted-foreground">Drafts waiting</p>
          <p className="mt-1 text-3xl font-semibold">{drafts}</p>
        </div>
        <div className="rounded-2xl border bg-background p-5">
          <p className="text-sm text-muted-foreground">Published items</p>
          <p className="mt-1 text-3xl font-semibold">
            {stats.reduce((sum, s) => sum + (s.drafts === null ? 0 : s.total - s.drafts), 0)}
          </p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="content-heading" className="rounded-2xl border bg-background">
          <h2 id="content-heading" className="border-b px-5 py-4 font-semibold">
            Content
          </h2>
          <ul className="divide-y">
            {stats.map((s) => (
              <li key={s.key}>
                <Link
                  href={`/admin/${s.key}`}
                  className="flex items-center gap-3 px-5 py-3 text-sm hover:bg-muted/50"
                >
                  <span className="flex-1 font-medium">{s.label}</span>
                  <span className="text-muted-foreground">
                    {s.total} total{s.drafts ? ` · ${s.drafts} draft${s.drafts === 1 ? "" : "s"}` : ""}
                  </span>
                  <ArrowRight aria-hidden className="size-4 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="recent-heading" className="rounded-2xl border bg-background">
          <div className="flex items-center justify-between border-b px-5 py-4">
            <h2 id="recent-heading" className="font-semibold">
              Recent messages
            </h2>
            <Link href="/admin/messages" className="text-sm text-brand hover:underline">
              View all
            </Link>
          </div>
          {recent.length ? (
            <ul className="divide-y">
              {recent.map((m) => (
                <li key={m.id}>
                  <Link
                    href={`/admin/messages/${m.id}`}
                    className="block px-5 py-3 text-sm hover:bg-muted/50"
                  >
                    <span className="flex justify-between gap-3">
                      <span className={m.status === "new" ? "font-semibold" : ""}>{m.name}</span>
                      <span className="text-xs text-muted-foreground">{formatShortDate(m.created_at)}</span>
                    </span>
                    <span className="block truncate text-muted-foreground">{m.subject || m.message}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="flex items-center gap-2 px-5 py-8 text-sm text-muted-foreground">
              <Inbox aria-hidden className="size-4" /> No messages yet.
            </p>
          )}
        </section>
      </div>
    </>
  );
}
