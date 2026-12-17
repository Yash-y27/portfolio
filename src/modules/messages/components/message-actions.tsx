"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Archive, Inbox, Mail, MailOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDelete } from "@/modules/admin/components/confirm-delete";
import { useActionRunner } from "@/modules/admin/components/use-action-runner";
import { deleteMessageAction, setMessageStatusAction } from "../actions";
import type { MessageStatus } from "../types";

export function MessageActions({ id, status, label }: { id: string; status: MessageStatus; label: string }) {
  const router = useRouter();
  const { pending, error, runAction } = useActionRunner();
  const marked = useRef(false);

  // Opening a new message marks it as read (once), through the same checked action.
  useEffect(() => {
    if (status === "new" && !marked.current) {
      marked.current = true;
      void setMessageStatusAction({ id, status: "read" }).then(() => router.refresh());
    }
  }, [id, status, router]);

  const set = (next: MessageStatus) => runAction(() => setMessageStatusAction({ id, status: next }));

  return (
    <div className="flex flex-wrap items-center gap-2">
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      {status === "archived" ? (
        <Button variant="outline" disabled={pending} onClick={() => set("read")}>
          <Inbox aria-hidden /> Move to inbox
        </Button>
      ) : (
        <Button variant="outline" disabled={pending} onClick={() => set("archived")}>
          <Archive aria-hidden /> Archive
        </Button>
      )}
      {status === "new" ? (
        <Button variant="outline" disabled={pending} onClick={() => set("read")}>
          <MailOpen aria-hidden /> Mark as read
        </Button>
      ) : (
        <Button variant="outline" disabled={pending} onClick={() => set("new")}>
          <Mail aria-hidden /> Mark as unread
        </Button>
      )}
      <ConfirmDelete
        itemLabel={label}
        onConfirm={async () => {
          const result = await deleteMessageAction({ id });
          if (result.ok) router.replace("/admin/messages");
          return result.ok;
        }}
      />
    </div>
  );
}
