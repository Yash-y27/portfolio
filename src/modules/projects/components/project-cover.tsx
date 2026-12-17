import Image from "next/image";
import { publicFileUrl } from "@/lib/storage/public-url";
import { cn } from "@/lib/utils";

/** Cover image, or a calm placeholder built from the title when no image is uploaded. */
export function ProjectCover({
  title,
  path,
  sizes,
  priority = false,
  className,
}: {
  title: string;
  path: string | null;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const url = publicFileUrl("media", path);
  return (
    <div className={cn("relative overflow-hidden bg-surface-mint", className)}>
      {url ? (
        <Image src={url} alt="" fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <div aria-hidden className="absolute inset-0 flex items-center justify-center">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,var(--accent),transparent_55%)]" />
          <span className="relative font-serif text-6xl italic text-brand/70">{title.charAt(0)}</span>
        </div>
      )}
    </div>
  );
}
