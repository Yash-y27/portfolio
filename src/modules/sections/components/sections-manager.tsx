"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ChevronDown, ExternalLink, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { ConfirmDelete } from "@/modules/admin/components/confirm-delete";
import { useActionRunner } from "@/modules/admin/components/use-action-runner";
import {
  addSectionAction,
  removeSectionAction,
  reorderSectionsAction,
  setSectionEnabledAction,
  updateSectionAction,
} from "../actions";

export type SectionItem = {
  id: string;
  key: string;
  display_name: string;
  heading: string | null;
  subheading: string | null;
  is_enabled: boolean;
  config: unknown;
  registered: boolean;
  adminHref: string | null;
};

function Toggle({
  checked,
  label,
  disabled,
  onChange,
}: {
  checked: boolean;
  label: string;
  disabled: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:opacity-50",
        checked ? "bg-brand" : "bg-input",
      )}
    >
      <span
        className={cn(
          "inline-block size-5 rounded-full bg-white shadow transition-transform",
          checked ? "translate-x-5.5" : "translate-x-0.5",
        )}
      />
    </button>
  );
}

function SectionEditor({ section, onDone }: { section: SectionItem; onDone: () => void }) {
  const { pending, error, runAction } = useActionRunner();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const id = (name: string) => `section-${section.id}-${name}`;

  return (
    <form
      className="grid gap-4 border-t bg-muted/30 p-4 sm:grid-cols-2 sm:p-5"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        void runAction(
          async () => {
            const result = await updateSectionAction({
              id: section.id,
              display_name: String(data.get("display_name") ?? ""),
              heading: String(data.get("heading") ?? ""),
              subheading: String(data.get("subheading") ?? ""),
              is_enabled: section.is_enabled,
              config: String(data.get("config") ?? ""),
            });
            setFieldErrors(
              result.ok
                ? {}
                : Object.fromEntries(
                    Object.entries(result.fieldErrors ?? {}).map(([k, v]) => [k, v[0] ?? ""]),
                  ),
            );
            return result;
          },
          () => onDone(),
        );
      }}
    >
      <div className="grid gap-2">
        <Label htmlFor={id("display_name")}>Menu label</Label>
        <Input
          id={id("display_name")}
          name="display_name"
          defaultValue={section.display_name}
          aria-invalid={Boolean(fieldErrors.display_name)}
        />
        {fieldErrors.display_name ? (
          <p className="text-sm text-destructive">{fieldErrors.display_name}</p>
        ) : null}
      </div>
      <div className="grid gap-2">
        <Label htmlFor={id("heading")}>Heading</Label>
        <Input id={id("heading")} name="heading" defaultValue={section.heading ?? ""} />
      </div>
      <div className="grid gap-2 sm:col-span-2">
        <Label htmlFor={id("subheading")}>Subheading</Label>
        <Input id={id("subheading")} name="subheading" defaultValue={section.subheading ?? ""} />
      </div>
      <div className="grid gap-2 sm:col-span-2">
        <Label htmlFor={id("config")}>Advanced settings (JSON)</Label>
        <Textarea
          id={id("config")}
          name="config"
          rows={4}
          spellCheck={false}
          className="font-mono text-xs"
          defaultValue={JSON.stringify(section.config ?? {}, null, 2)}
          aria-describedby={id("config-help")}
        />
        <p id={id("config-help")} className="text-xs text-muted-foreground">
          Optional. For example {`{"limit": 6}`} to show at most six items. Invalid settings are refused.
        </p>
      </div>
      {error ? (
        <p role="alert" className="text-sm text-destructive sm:col-span-2">
          {error}
        </p>
      ) : null}
      <div className="flex justify-end gap-2 sm:col-span-2">
        <Button type="button" variant="ghost" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 aria-hidden className="animate-spin" /> : null} Save section
        </Button>
      </div>
    </form>
  );
}

export function SectionsManager({ sections, available }: { sections: SectionItem[]; available: string[] }) {
  const { pending, error, runAction } = useActionRunner();
  const [editing, setEditing] = useState<string | null>(null);
  const [toAdd, setToAdd] = useState(available[0] ?? "");

  const move = (index: number, delta: -1 | 1) => {
    const ids = sections.map((s) => s.id);
    const target = index + delta;
    [ids[index], ids[target]] = [ids[target]!, ids[index]!];
    void runAction(() => reorderSectionsAction({ ids }));
  };

  return (
    <div className="grid gap-4">
      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}
      <ol
        className="overflow-hidden rounded-2xl border bg-background"
        aria-label="Homepage sections in order"
      >
        {sections.map((section, index) => (
          <li key={section.id} className="border-b last:border-b-0">
            <div className="flex flex-wrap items-center gap-3 p-4">
              <span className="w-6 text-center font-mono text-xs text-muted-foreground">{index + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{section.display_name}</p>
                <p className="text-xs text-muted-foreground">
                  {section.key}
                  {section.registered ? "" : " · not available in this version"}
                  {section.adminHref ? (
                    <>
                      {" · "}
                      <Link href={section.adminHref} className="text-brand underline underline-offset-2">
                        Edit content
                      </Link>
                    </>
                  ) : null}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Toggle
                  checked={section.is_enabled}
                  disabled={pending}
                  label={`Show ${section.display_name} on the homepage`}
                  onChange={(enabled) =>
                    void runAction(() => setSectionEnabledAction({ id: section.id, enabled }))
                  }
                />
                <Button
                  variant="ghost"
                  size="icon-sm"
                  disabled={pending || index === 0}
                  aria-label={`Move ${section.display_name} up`}
                  onClick={() => move(index, -1)}
                >
                  <ArrowUp aria-hidden />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  disabled={pending || index === sections.length - 1}
                  aria-label={`Move ${section.display_name} down`}
                  onClick={() => move(index, 1)}
                >
                  <ArrowDown aria-hidden />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-expanded={editing === section.id}
                  aria-controls={`section-editor-${section.id}`}
                  onClick={() => setEditing(editing === section.id ? null : section.id)}
                >
                  Edit{" "}
                  <ChevronDown
                    aria-hidden
                    className={cn("transition-transform", editing === section.id && "rotate-180")}
                  />
                </Button>
                <ConfirmDelete
                  compact
                  itemLabel={section.display_name}
                  onConfirm={() => runAction(() => removeSectionAction({ id: section.id }))}
                />
              </div>
            </div>
            {editing === section.id ? (
              <div id={`section-editor-${section.id}`}>
                <SectionEditor section={section} onDone={() => setEditing(null)} />
              </div>
            ) : null}
          </li>
        ))}
      </ol>

      <div className="flex flex-col gap-2 rounded-2xl border border-dashed bg-background p-4 sm:flex-row sm:items-center">
        {available.length ? (
          <>
            <Label htmlFor="add-section" className="sm:mr-2">
              Add a section
            </Label>
            <select
              id="add-section"
              value={toAdd}
              onChange={(e) => setToAdd(e.target.value)}
              className="h-9 rounded-md border border-input bg-background px-3 text-sm shadow-xs"
            >
              {available.map((key) => (
                <option key={key} value={key}>
                  {key}
                </option>
              ))}
            </select>
            <Button
              variant="outline"
              disabled={pending || !toAdd}
              onClick={() => void runAction(() => addSectionAction({ key: toAdd }))}
            >
              <Plus aria-hidden /> Add
            </Button>
            <p className="text-xs text-muted-foreground sm:ml-auto">New sections start hidden.</p>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">Every available section is already on the homepage.</p>
        )}
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm text-brand hover:underline sm:ml-auto"
        >
          Preview homepage <ExternalLink aria-hidden className="size-3.5" />
        </a>
      </div>
    </div>
  );
}
