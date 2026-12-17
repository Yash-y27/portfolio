import { ArrowUp } from "lucide-react";
import { detectPlatform, SocialIcon } from "@/components/icons/social-icon";
import type { SocialLink } from "@/modules/settings/types";
import { Container } from "./container";
import type { HeaderLink } from "./site-header";

type SiteFooterProps = {
  ownerName: string;
  footerText: string | null;
  links: HeaderLink[];
  socialLinks: SocialLink[];
  year: number;
};

export function SiteFooter({ ownerName, footerText, links, socialLinks, year }: SiteFooterProps) {
  return (
    <footer className="border-t bg-background">
      <Container className="grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <p className="text-xl font-semibold tracking-tight">{ownerName}</p>
          {footerText ? <p className="mt-3 text-sm text-muted-foreground">{footerText}</p> : null}
        </div>
        {links.length > 0 ? (
          <nav aria-label="Footer">
            <h2 className="mb-4 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Explore
            </h2>
            <ul className="grid gap-2 text-sm">
              {links.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="hover:text-brand">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
        {socialLinks.length > 0 ? (
          <div>
            <h2 className="mb-4 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Elsewhere
            </h2>
            <ul className="grid gap-2 text-sm">
              {socialLinks.map((link) => (
                <li key={link.url}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer me"
                    className="inline-flex items-center gap-2 hover:text-brand"
                  >
                    <SocialIcon platform={detectPlatform(link.url)} className="size-4" />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </Container>
      <Container className="flex items-center justify-between border-t py-6 text-sm text-muted-foreground">
        <p>
          © {year} {ownerName}
        </p>
        <a href="#main" className="inline-flex items-center gap-1.5 hover:text-foreground">
          Back to top <ArrowUp aria-hidden className="size-4" />
        </a>
      </Container>
    </footer>
  );
}
