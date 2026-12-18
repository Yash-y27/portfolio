import Link from "next/link";
import { formatShortDate } from "@/lib/format";
import type { AdminRow, ResourceDef } from "../types";
import { RowActions } from "./row-actions";
import { StatusBadge } from "./status-badge";

type DataTableProps = {
  def: ResourceDef;
  rows: AdminRow[];
  /** Reordering is offered only on the unfiltered first page, where positions are clear. */
  allowReorder: boolean;
  emptyMessage: string;
};

function text(value: unknown): string {
  return typeof value === "string" ? value : value == null ? "" : String(value);
}

export function DataTable({ def, rows, allowReorder, emptyMessage }: DataTableProps) {
  if (!rows.length) {
    return (
      <div className="rounded-2xl border border-dashed bg-background px-6 py-14 text-center text-sm text-muted-foreground">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border bg-background">
      <table className="w-full text-sm">
        <caption className="sr-only">{def.plural}</caption>
        <thead className="border-b bg-muted/50 text-left text-xs text-muted-foreground uppercase">
          <tr>
            <th scope="col" className="w-full px-4 py-3 font-medium sm:w-3/5">
              Name
            </th>
            {def.hasStatus ? (
              <th scope="col" className="hidden px-4 py-3 font-medium whitespace-nowrap sm:table-cell">
                Status
              </th>
            ) : null}
            <th scope="col" className="hidden px-4 py-3 font-medium whitespace-nowrap md:table-cell">
              Updated
            </th>
            <th scope="col" className="px-4 py-3 text-right font-medium">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((row, index) => {
            const title = text(row[def.display.title]) || "Untitled";
            const subtitle = def.display.subtitle ? text(row[def.display.subtitle]) : "";
            const status = row.status === "published" || row.status === "draft" ? row.status : undefined;
            return (
              <tr key={row.id} className="align-middle">
                <td className="max-w-0 px-4 py-3">
                  <Link href={`/admin/${def.key}/${row.id}`} className="font-medium hover:text-brand">
                    {title}
                  </Link>
                  {subtitle ? <p className="truncate text-muted-foreground">{subtitle}</p> : null}
                  {status ? <StatusBadge status={status} className="mt-1 sm:hidden" /> : null}
                </td>
                {def.hasStatus ? (
                  <td className="hidden px-4 py-3 sm:table-cell">
                    {status ? <StatusBadge status={status} /> : null}
                  </td>
                ) : null}
                <td className="hidden px-4 py-3 whitespace-nowrap text-muted-foreground md:table-cell">
                  {formatShortDate(text(row.updated_at))}
                </td>
                <td className="px-2 py-2">
                  <RowActions
                    resource={def.key}
                    id={row.id}
                    label={title}
                    status={def.hasStatus ? status : undefined}
                    canMoveUp={def.orderable && allowReorder ? index > 0 : undefined}
                    canMoveDown={def.orderable && allowReorder ? index < rows.length - 1 : undefined}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
