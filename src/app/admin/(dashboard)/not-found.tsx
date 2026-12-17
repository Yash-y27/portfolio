import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AdminNotFound() {
  return (
    <div className="rounded-2xl border bg-background px-6 py-16 text-center">
      <h1 className="text-xl font-semibold">Not found</h1>
      <p className="mt-2 text-sm text-muted-foreground">This item may have been deleted.</p>
      <Button asChild className="mt-6">
        <Link href="/admin">Back to overview</Link>
      </Button>
    </div>
  );
}
