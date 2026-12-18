import Image from "next/image";
import { Quote, Star } from "lucide-react";
import { SectionShell } from "@/components/layout/section-shell";
import { initials } from "@/lib/format";
import { publicFileUrl } from "@/lib/storage/public-url";
import type { SectionProps } from "@/modules/sections/define-section";
import type { TestimonialsConfig } from "../schema";
import type { PublicTestimonial } from "../types";

export function TestimonialsSection({ data, meta }: SectionProps<PublicTestimonial[], TestimonialsConfig>) {
  return (
    <SectionShell
      id={meta.key}
      index={meta.index}
      eyebrow={meta.displayName}
      heading={meta.heading}
      subheading={meta.subheading}
    >
      <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {data.map((item) => {
          const avatar = publicFileUrl("media", item.author_avatar_path);
          const byline = [item.author_role, item.author_company].filter(Boolean).join(", ");
          return (
            <li key={item.id}>
              <figure className="flex h-full flex-col rounded-3xl border bg-card p-6 shadow-card">
                <Quote aria-hidden className="size-6 text-brand/40" />
                {item.rating ? (
                  <p className="mt-3 flex gap-0.5" role="img" aria-label={`Rated ${item.rating} out of 5`}>
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star
                        key={i}
                        aria-hidden
                        className={
                          i < item.rating! ? "size-4 fill-amber-400 text-amber-400" : "size-4 text-muted"
                        }
                      />
                    ))}
                  </p>
                ) : null}
                <blockquote className="mt-3 flex-1 leading-relaxed text-pretty">“{item.quote}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-sm font-semibold">
                    {avatar ? (
                      <Image src={avatar} alt="" fill sizes="40px" className="object-cover" />
                    ) : (
                      initials(item.author_name)
                    )}
                  </span>
                  <span>
                    <span className="block font-medium">{item.author_name}</span>
                    {byline ? <span className="block text-sm text-muted-foreground">{byline}</span> : null}
                  </span>
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
    </SectionShell>
  );
}
