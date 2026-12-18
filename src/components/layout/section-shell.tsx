import { Container } from "./container";
import { cn } from "@/lib/utils";

type SectionShellProps = {
  id: string;
  index: number;
  eyebrow: string;
  heading?: string | null;
  subheading?: string | null;
  tone?: "plain" | "tint";
  className?: string;
  children: React.ReactNode;
};

/**
 * Shared frame for every homepage section: anchor id, numbered eyebrow, heading and
 * spacing. Sections only render their own content inside it.
 */
export function SectionShell({
  id,
  index,
  eyebrow,
  heading,
  subheading,
  tone = "plain",
  className,
  children,
}: SectionShellProps) {
  const headingId = `${id}-heading`;
  return (
    <section
      id={id}
      aria-labelledby={heading ? headingId : undefined}
      aria-label={heading ? undefined : eyebrow}
      className={cn("scroll-mt-24 py-20 sm:py-24", tone === "tint" && "bg-surface-tint", className)}
    >
      <Container>
        <header className="mb-10 max-w-2xl sm:mb-14">
          <p className="mb-3 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            <span className="font-mono text-brand">{String(index).padStart(2, "0")}</span>
            <span aria-hidden className="h-px w-8 bg-border" />
            {eyebrow}
          </p>
          {heading ? (
            <h2 id={headingId} className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              {heading}
            </h2>
          ) : null}
          {subheading ? (
            <p className="mt-3 text-pretty text-muted-foreground sm:text-lg">{subheading}</p>
          ) : null}
        </header>
        {children}
      </Container>
    </section>
  );
}
