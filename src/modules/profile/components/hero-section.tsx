import Image from "next/image";
import { ArrowRight, Download, MapPin } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { initials } from "@/lib/format";
import { publicFileUrl } from "@/lib/storage/public-url";
import type { SectionProps } from "@/modules/sections/define-section";
import type { HeroConfig } from "../schema";
import type { Profile } from "../types";

export type HeroData = { profile: Profile | null };

/** Splits the headline so its last word can carry the blue accent. */
export function splitHeadline(headline: string): { lead: string; accent: string } {
  const words = headline.trim().split(/\s+/);
  if (words.length < 2) return { lead: "", accent: headline.trim() };
  return { lead: words.slice(0, -1).join(" "), accent: words.at(-1)! };
}

export function HeroSection({ data, config }: SectionProps<HeroData, HeroConfig>) {
  const profile = data.profile;
  if (!profile) return null;

  const { lead, accent } = splitHeadline(profile.headline);
  const avatarUrl = publicFileUrl("media", profile.avatar_path);
  const resumeUrl = config.showResumeButton ? publicFileUrl("documents", profile.resume_path) : null;

  return (
    <section id="hero" aria-labelledby="hero-heading" className="relative isolate overflow-hidden">
      {/* Decorative background: soft blue glow and a faint grid, masked at the edges. */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute -top-40 right-[-10%] h-[36rem] w-[36rem] rounded-full bg-accent/60 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:56px_56px] opacity-40 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
      </div>

      <Container className="grid items-center gap-14 pb-20 pt-12 sm:pt-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10 lg:pb-28 lg:pt-20">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
          {profile.availability_status ? (
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border bg-background/80 px-3 py-1.5 text-sm text-muted-foreground shadow-card backdrop-blur">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex size-2 rounded-full bg-brand" />
              </span>
              {profile.availability_status}
            </p>
          ) : null}

          <p className="mb-3 text-lg text-muted-foreground">{profile.full_name}</p>
          <h1
            id="hero-heading"
            className="text-balance text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl"
          >
            {lead ? <>{lead} </> : null}
            <span className="text-brand">{accent}</span>
          </h1>

          {profile.tagline ? (
            <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
              {profile.tagline}
            </p>
          ) : null}

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" className="h-12 rounded-full px-6">
              <a href={config.primaryCta.href}>
                {config.primaryCta.label}
                <ArrowRight aria-hidden />
              </a>
            </Button>
            {resumeUrl ? (
              <Button asChild size="lg" variant="outline" className="h-12 rounded-full bg-background px-6">
                <a href={resumeUrl} target="_blank" rel="noopener noreferrer">
                  Download résumé
                  <Download aria-hidden />
                </a>
              </Button>
            ) : null}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-sm animate-in fade-in slide-in-from-bottom-6 duration-1000 lg:max-w-none">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border bg-surface-tint shadow-card">
            {avatarUrl ? (
              <Image
                src={avatarUrl}
                alt={`Portrait of ${profile.full_name}`}
                fill
                priority
                sizes="(min-width: 1024px) 420px, 90vw"
                className="object-cover"
              />
            ) : (
              <div className="flex size-full items-center justify-center">
                <div aria-hidden className="absolute size-64 rounded-full border border-brand/20" />
                <div aria-hidden className="absolute size-44 rounded-full border border-brand/30" />
                <span
                  className="text-7xl font-semibold tracking-tight text-brand"
                  aria-label={profile.full_name}
                >
                  {initials(profile.full_name)}
                </span>
              </div>
            )}
          </div>

          {profile.location ? (
            <p className="absolute -top-4 right-4 inline-flex items-center gap-1.5 rounded-full border bg-background px-3 py-1.5 text-sm shadow-card">
              <MapPin aria-hidden className="size-4 text-brand" />
              {profile.location}
            </p>
          ) : null}

          {config.highlights.length > 0 ? (
            <dl className="absolute -bottom-6 left-1/2 flex w-[calc(100%-2rem)] -translate-x-1/2 divide-x rounded-2xl border bg-background/95 shadow-card backdrop-blur sm:-left-6 sm:w-auto sm:translate-x-0">
              {config.highlights.map((item) => (
                <div
                  key={`${item.value}-${item.label}`}
                  className="flex flex-1 flex-col px-4 py-3 sm:min-w-28"
                >
                  <dt className="text-xs leading-tight text-muted-foreground">{item.label}</dt>
                  <dd className="order-first text-2xl font-semibold tracking-tight">{item.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
