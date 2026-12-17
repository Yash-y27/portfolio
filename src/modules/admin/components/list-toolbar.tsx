import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type ListToolbarProps = {
  action: string;
  q?: string;
  status?: string;
  statusOptions?: { value: string; label: string }[];
  searchLabel: string;
};

/** A plain GET form: search and filters live in the URL and work without JavaScript. */
export function ListToolbar({ action, q, status, statusOptions, searchLabel }: ListToolbarProps) {
  return (
    <form action={action} method="get" role="search" className="mb-4 flex flex-col gap-2 sm:flex-row">
      <div className="relative flex-1">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search…"
          aria-label={searchLabel}
          maxLength={80}
          className="bg-background pl-9"
        />
      </div>
      {statusOptions ? (
        <select
          name="status"
          defaultValue={status ?? ""}
          aria-label="Filter by status"
          className="h-9 rounded-md border border-input bg-background px-3 text-sm shadow-xs"
        >
          {statusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : null}
      <Button type="submit" variant="outline">
        Apply
      </Button>
    </form>
  );
}
