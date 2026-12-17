"use client";

import { useState, useTransition } from "react";
import { AlertDialog } from "radix-ui";
import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type ConfirmDeleteProps = {
  itemLabel: string;
  onConfirm: () => Promise<boolean>;
  /** Icon-only trigger for table rows. */
  compact?: boolean;
};

/** Asks before deleting; the dialog stays open while the delete runs. */
export function ConfirmDelete({ itemLabel, onConfirm, compact }: ConfirmDeleteProps) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <AlertDialog.Root open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <AlertDialog.Trigger asChild>
        {compact ? (
          <Button variant="ghost" size="icon-sm" aria-label={`Delete ${itemLabel}`} title="Delete">
            <Trash2 aria-hidden className="text-destructive" />
          </Button>
        ) : (
          <Button variant="outline" className="text-destructive hover:text-destructive">
            <Trash2 aria-hidden /> Delete
          </Button>
        )}
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/40 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border bg-background p-6 shadow-lg">
          <AlertDialog.Title className="text-lg font-semibold">Delete “{itemLabel}”?</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm text-muted-foreground">
            This removes it from the site and from the admin, along with any files uploaded for it. This
            cannot be undone.
          </AlertDialog.Description>
          <div className="mt-6 flex justify-end gap-2">
            <AlertDialog.Cancel asChild>
              <Button variant="outline" disabled={pending}>
                Cancel
              </Button>
            </AlertDialog.Cancel>
            <Button
              variant="destructive"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  const done = await onConfirm();
                  if (done) setOpen(false);
                })
              }
            >
              {pending ? <Loader2 aria-hidden className="animate-spin" /> : <Trash2 aria-hidden />}
              Delete
            </Button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
