import { cn } from "@/lib/utils";

const STYLES: Record<string, string> = {
  published: "bg-emerald-50 text-emerald-800 ring-emerald-600/20",
  draft: "bg-amber-50 text-amber-800 ring-amber-600/20",
  new: "bg-blue-50 text-blue-800 ring-blue-600/20",
  read: "bg-slate-50 text-slate-700 ring-slate-500/20",
  archived: "bg-slate-100 text-slate-600 ring-slate-500/20",
};

const LABELS: Record<string, string> = {
  published: "Published",
  draft: "Draft",
  new: "New",
  read: "Read",
  archived: "Archived",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        STYLES[status] ?? STYLES.read,
        className,
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current opacity-70" />
      {LABELS[status] ?? status}
    </span>
  );
}
