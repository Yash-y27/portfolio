"use client";

import { useId, useRef, useState } from "react";
import Image from "next/image";
import { FileText, Loader2, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { publicFileUrl } from "@/lib/storage/public-url";
import type { Bucket } from "../types";
import { fileExtension, matchesSignature } from "../file-signature";
import { buildUploadPath, validateUpload } from "../upload";

type FileFieldProps = {
  id: string;
  bucket: Bucket;
  folder: string;
  accept: string;
  image: boolean;
  value: string;
  /** The path saved in the database when the form opened; never deleted from here. */
  savedValue: string;
  onChange: (path: string) => void;
  invalid?: boolean;
  describedBy?: string;
};

/**
 * Uploads straight to Supabase Storage as the signed-in admin. Storage policies
 * allow writes only for admins, and the bucket enforces file type and size.
 * Files replaced before saving are removed here; files replaced after saving are
 * removed by the server once the new path is stored.
 */
export function FileField(props: FileFieldProps) {
  const { id, bucket, folder, accept, image, value, savedValue, onChange, invalid, describedBy } = props;
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const statusId = useId();
  const url = publicFileUrl(bucket, value);

  async function discardUnsaved(path: string) {
    if (path && path !== savedValue) {
      await createBrowserSupabase().storage.from(bucket).remove([path]);
    }
  }

  async function handleFile(file: File) {
    const problem = validateUpload(file, bucket);
    if (problem) {
      setError(problem);
      return;
    }
    const path = buildUploadPath(folder, file.type);
    // Same check the server repeats on save: the bytes must match the type.
    const head = new Uint8Array(await file.slice(0, 64).arrayBuffer());
    if (!matchesSignature(head, fileExtension(path))) {
      setError("That file is not a real image or PDF. Export it again and retry.");
      return;
    }
    setBusy(true);
    setError(null);
    const { error: uploadError } = await createBrowserSupabase()
      .storage.from(bucket)
      .upload(path, file, { contentType: file.type, upsert: false, cacheControl: "31536000" });
    setBusy(false);
    if (uploadError) {
      setError("Upload failed. Check the file and try again.");
      return;
    }
    await discardUnsaved(value);
    onChange(path);
  }

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed bg-muted/30 p-3">
        {url && image ? (
          <div className="relative size-16 overflow-hidden rounded-lg border bg-background">
            <Image src={url} alt="Current upload" fill sizes="64px" className="object-cover" />
          </div>
        ) : url ? (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline"
          >
            <FileText aria-hidden className="size-4" /> View current file
          </a>
        ) : (
          <p className="text-sm text-muted-foreground">No file yet.</p>
        )}
        <div className="ml-auto flex gap-2">
          <input
            ref={inputRef}
            id={id}
            type="file"
            accept={accept}
            className="sr-only"
            aria-invalid={invalid}
            aria-describedby={[describedBy, statusId].filter(Boolean).join(" ")}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void handleFile(file);
            }}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            {busy ? <Loader2 aria-hidden className="animate-spin" /> : <Upload aria-hidden />}
            {busy ? "Uploading…" : value ? "Replace" : "Upload"}
          </Button>
          {value ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={() => {
                void discardUnsaved(value);
                onChange("");
              }}
            >
              <Trash2 aria-hidden /> Remove
            </Button>
          ) : null}
        </div>
      </div>
      <p
        id={statusId}
        role={error ? "alert" : undefined}
        className={error ? "text-sm text-destructive" : "sr-only"}
      >
        {error ?? (busy ? "Uploading" : "")}
      </p>
    </div>
  );
}
