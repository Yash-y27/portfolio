"use client";

import Link from "next/link";
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteResourceAction, moveResourceAction, setResourceStatusAction } from "../actions";
import { ConfirmDelete } from "./confirm-delete";
import { useActionRunner } from "./use-action-runner";

type RowActionsProps = {
  resource: string;
  id: string;
  label: string;
  status?: "draft" | "published";
  canMoveUp?: boolean;
  canMoveDown?: boolean;
};

export function RowActions({ resource, id, label, status, canMoveUp, canMoveDown }: RowActionsProps) {
  const { pending, error, runAction } = useActionRunner();
  const orderable = canMoveUp !== undefined;

  return (
    <div className="flex items-center justify-end gap-0.5">
      {error ? (
        <span role="alert" className="mr-2 max-w-48 text-xs text-destructive">
          {error}
        </span>
      ) : null}
      {orderable ? (
        <>
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={pending || !canMoveUp}
            aria-label={`Move ${label} up`}
            title="Move up"
            onClick={() => runAction(() => moveResourceAction({ resource, id, direction: "up" }))}
          >
            <ArrowUp aria-hidden />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={pending || !canMoveDown}
            aria-label={`Move ${label} down`}
            title="Move down"
            onClick={() => runAction(() => moveResourceAction({ resource, id, direction: "down" }))}
          >
            <ArrowDown aria-hidden />
          </Button>
        </>
      ) : null}
      {status ? (
        <Button
          variant="ghost"
          size="icon-sm"
          disabled={pending}
          aria-label={status === "published" ? `Unpublish ${label}` : `Publish ${label}`}
          title={status === "published" ? "Unpublish" : "Publish"}
          onClick={() =>
            runAction(() =>
              setResourceStatusAction({
                resource,
                id,
                status: status === "published" ? "draft" : "published",
              }),
            )
          }
        >
          {status === "published" ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
        </Button>
      ) : null}
      <Button asChild variant="ghost" size="icon-sm" title="Edit">
        <Link href={`/admin/${resource}/${id}`} aria-label={`Edit ${label}`}>
          <Pencil aria-hidden />
        </Link>
      </Button>
      <ConfirmDelete
        compact
        itemLabel={label}
        onConfirm={() => runAction(() => deleteResourceAction({ resource, id }))}
      />
    </div>
  );
}
