"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Container } from "./container";

export type HeaderLink = { href: string; label: string };

type SiteHeaderProps = {
  brandName: string;
  brandInitials: string;
  links: HeaderLink[];
  cta: HeaderLink | null;
};

export function SiteHeader({ brandName, brandInitials, links, cta }: SiteHeaderProps) {
  const [open, setOpen] = useState(false);
  // Many sections do not fit in one row on tablets, so the menu button stays until xl.
  // Class names are written out in full so Tailwind can find them.
  const compact = links.length > 5;
  const showWide = compact ? "hidden xl:block" : "hidden md:block";
  const showWideFlex = compact ? "hidden xl:inline-flex" : "hidden md:inline-flex";
  const hideWide = compact ? "xl:hidden" : "md:hidden";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-transparent bg-background/80 backdrop-blur transition-[border-color,box-shadow] duration-300",
        (scrolled || open) && "border-border shadow-[0_1px_12px_oklch(0.21_0.03_260/0.05)]",
      )}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <Container className="flex h-16 items-center justify-between gap-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-xl font-semibold tracking-tight"
          onClick={() => setOpen(false)}
        >
          <span
            aria-hidden
            className="flex size-9 items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground"
          >
            {brandInitials}
          </span>
          <span>{brandName}</span>
        </Link>

        <nav aria-label="Main" className={showWide}>
          <ul className="flex items-center gap-1">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="rounded-full px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          {cta ? (
            <Button asChild className={cn("rounded-full", showWideFlex)}>
              <a href={cta.href}>{cta.label}</a>
            </Button>
          ) : null}
          {links.length > 0 ? (
            <Button
              variant="ghost"
              size="icon"
              className={cn("rounded-full", hideWide)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X aria-hidden /> : <Menu aria-hidden />}
            </Button>
          ) : null}
        </div>
      </Container>

      <nav
        id="mobile-nav"
        aria-label="Main"
        hidden={!open}
        className={cn("border-t bg-background", hideWide)}
      >
        <Container className="py-4">
          <ul className="grid gap-1">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-2xl px-4 py-3 text-base hover:bg-secondary"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          {cta ? (
            <Button asChild className="mt-3 h-11 w-full rounded-full">
              <a href={cta.href} onClick={() => setOpen(false)}>
                {cta.label}
              </a>
            </Button>
          ) : null}
        </Container>
      </nav>
    </header>
  );
}
