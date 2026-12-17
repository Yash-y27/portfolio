import Image from "next/image";
import { Award, ExternalLink, FileText } from "lucide-react";
import { SectionShell } from "@/components/layout/section-shell";
import { formatMonthYear } from "@/lib/format";
import { publicFileUrl } from "@/lib/storage/public-url";
import type { SectionProps } from "@/modules/sections/define-section";
import type { CertificationsConfig } from "../schema";
import type { PublicCertification } from "../types";

export function CertificationsSection({
  data,
  meta,
}: SectionProps<PublicCertification[], CertificationsConfig>) {
  return (
    <SectionShell
      id={meta.key}
      index={meta.index}
      eyebrow={meta.displayName}
      heading={meta.heading}
      subheading={meta.subheading}
    >
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((cert) => {
          const image = publicFileUrl("media", cert.image_path);
          const document = publicFileUrl("documents", cert.document_path);
          return (
            <li key={cert.id}>
              <article className="flex h-full flex-col rounded-3xl border bg-card p-6 shadow-card">
                <div className="flex items-start gap-4">
                  <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-secondary">
                    {image ? (
                      <Image src={image} alt="" fill sizes="48px" className="object-contain p-1.5" />
                    ) : (
                      <Award aria-hidden className="size-5 text-brand" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-pretty font-semibold leading-snug tracking-tight">{cert.name}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{cert.issuer}</p>
                  </div>
                </div>
                <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-muted-foreground">Issued</dt>
                    <dd>
                      <time dateTime={cert.issue_date}>{formatMonthYear(cert.issue_date)}</time>
                    </dd>
                  </div>
                  {cert.expiry_date ? (
                    <div>
                      <dt className="text-muted-foreground">Expires</dt>
                      <dd>
                        <time dateTime={cert.expiry_date}>{formatMonthYear(cert.expiry_date)}</time>
                      </dd>
                    </div>
                  ) : null}
                  {cert.credential_id ? (
                    <div className="col-span-2">
                      <dt className="text-muted-foreground">Credential ID</dt>
                      <dd className="break-all font-mono text-xs">{cert.credential_id}</dd>
                    </div>
                  ) : null}
                </dl>
                {cert.credential_url || document ? (
                  <div className="mt-auto flex flex-wrap gap-4 pt-5 text-sm font-medium">
                    {cert.credential_url ? (
                      <a
                        href={cert.credential_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-brand hover:underline"
                      >
                        Verify credential <ExternalLink aria-hidden className="size-3.5" />
                        <span className="sr-only">for {cert.name}</span>
                      </a>
                    ) : null}
                    {document ? (
                      <a
                        href={document}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-brand hover:underline"
                      >
                        View certificate <FileText aria-hidden className="size-3.5" />
                        <span className="sr-only">for {cert.name}</span>
                      </a>
                    ) : null}
                  </div>
                ) : null}
              </article>
            </li>
          );
        })}
      </ul>
    </SectionShell>
  );
}
