import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdminPage } from "@/lib/auth";
import { AdminShell } from "@/modules/admin/components/admin-shell";
import { countUnreadMessages } from "@/modules/messages/service";

// The proxy only redirects early. This layout checks the session and admin role
// again, and so does every page, data loader and Server Action below it.
async function AdminGate({ children }: { children: React.ReactNode }) {
  await requireAdminPage();
  const unread = await countUnreadMessages();
  return <AdminShell unread={unread}>{children}</AdminShell>;
}

function ShellFallback() {
  return (
    <div className="mx-auto grid max-w-5xl gap-4 px-4 py-10" aria-busy="true">
      <span className="sr-only">Loading admin</span>
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

export default function DashboardLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}
