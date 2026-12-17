"use client";

import { createElement, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "radix-ui";
import {
  Award,
  Briefcase,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  LayoutList,
  LogOut,
  type LucideIcon,
  Menu,
  MessageSquareQuote,
  Settings,
  ShieldCheck,
  Sparkles,
  Tags,
  UserRound,
  Wrench,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { signOutAction } from "@/modules/auth/actions";
import { ADMIN_NAV, isActiveNav } from "../nav";

const ICONS: Record<string, LucideIcon> = {
  overview: LayoutDashboard,
  messages: Inbox,
  projects: FolderKanban,
  skills: Wrench,
  categories: Tags,
  experience: Briefcase,
  education: GraduationCap,
  certifications: Award,
  services: Sparkles,
  testimonials: MessageSquareQuote,
  profile: UserRound,
  sections: LayoutList,
  settings: Settings,
  security: ShieldCheck,
};

function NavLinks({ unread, onNavigate }: { unread: number; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="grid gap-6">
      {ADMIN_NAV.map((group) => (
        <div key={group.label}>
          <p className="mb-2 px-3 text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {group.label}
          </p>
          <ul className="grid gap-0.5">
            {group.items.map((item) => {
              const active = isActiveNav(item.href, pathname);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "text-foreground/80 hover:bg-accent hover:text-foreground",
                    )}
                  >
                    {createElement(ICONS[item.icon] ?? LayoutDashboard, {
                      "aria-hidden": true,
                      className: "size-4",
                    })}
                    <span className="flex-1">{item.label}</span>
                    {item.badge === "unread" && unread > 0 ? (
                      <span
                        className={cn(
                          "rounded-full px-1.5 text-xs font-semibold",
                          active ? "bg-primary-foreground text-primary" : "bg-brand text-white",
                        )}
                      >
                        {unread}
                        <span className="sr-only"> unread</span>
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function SidebarFooter() {
  return (
    <div className="grid gap-1 border-t pt-4">
      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-foreground/80 hover:bg-accent"
      >
        <ExternalLink aria-hidden className="size-4" /> View site
      </a>
      <form action={signOutAction}>
        <button
          type="submit"
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-foreground/80 hover:bg-accent"
        >
          <LogOut aria-hidden className="size-4" /> Sign out
        </button>
      </form>
    </div>
  );
}

function Brand() {
  return (
    <Link href="/admin" className="flex items-center gap-2.5 px-3 font-semibold tracking-tight">
      <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary text-xs text-primary-foreground">
        A
      </span>
      Admin
    </Link>
  );
}

export function AdminShell({ unread, children }: { unread: number; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col gap-6 overflow-y-auto border-r bg-background p-4 lg:flex">
        <Brand />
        <div className="flex-1">
          <NavLinks unread={unread} />
        </div>
        <SidebarFooter />
      </aside>

      <div className="sticky top-0 z-40 flex items-center justify-between border-b bg-background/90 px-4 py-3 backdrop-blur lg:hidden">
        <Brand />
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger asChild>
            <Button variant="outline" size="icon" aria-label="Open menu">
              <Menu aria-hidden />
            </Button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
            <Dialog.Content className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col gap-6 overflow-y-auto bg-background p-4 shadow-xl">
              <div className="flex items-center justify-between">
                <Dialog.Title asChild>
                  <span>
                    <Brand />
                  </span>
                </Dialog.Title>
                <Dialog.Close asChild>
                  <Button variant="ghost" size="icon" aria-label="Close menu">
                    <X aria-hidden />
                  </Button>
                </Dialog.Close>
              </div>
              <Dialog.Description className="sr-only">Admin navigation</Dialog.Description>
              <div className="flex-1">
                <NavLinks unread={unread} onNavigate={() => setOpen(false)} />
              </div>
              <SidebarFooter />
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>

      <main id="main" className="min-w-0 px-4 py-8 sm:px-8 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
