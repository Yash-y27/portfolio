"use client";

import { useEffect, useState } from "react";
import { Controller, useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { detectPlatform, SocialIcon } from "@/components/icons/social-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ActionResult } from "@/lib/action-result";
import { slugify } from "@/lib/slug";
import { cn } from "@/lib/utils";
import type { FieldDef, SelectOption } from "../types";
import { quickAddSkillAction } from "@/modules/skills/actions";
import { FileField } from "./file-field";

const selectClass =
  "h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive";

type ControlProps = {
  field: FieldDef;
  inputId: string;
  describedBy?: string;
  invalid: boolean;
  options: SelectOption[];
  isNew: boolean;
  savedValues: Record<string, unknown>;
};

function SlugSync({ name, from }: { name: string; from: string }) {
  const { setValue, getFieldState } = useFormContext();
  const source = useWatch({ name: from }) as string | undefined;
  useEffect(() => {
    // Fill the slug from the title until the user edits the slug by hand.
    if (!getFieldState(name).isDirty) setValue(name, slugify(source ?? ""), { shouldValidate: false });
  }, [source, name, setValue, getFieldState]);
  return null;
}

type QuickAdd = (name: string) => Promise<ActionResult<SelectOption>>;

const QUICK_ADD: Record<"skills", QuickAdd> = {
  skills: (name) => quickAddSkillAction({ name }),
};

function MultiSelect({
  name,
  options,
  inputId,
  quickAdd,
}: {
  name: string;
  options: SelectOption[];
  inputId: string;
  quickAdd?: QuickAdd;
}) {
  const [filter, setFilter] = useState("");
  const [added, setAdded] = useState<SelectOption[]>([]);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const all = [...options, ...added.filter((a) => !options.some((o) => o.value === a.value))];
  const term = filter.trim();
  const shown = all.filter((o) => o.label.toLowerCase().includes(term.toLowerCase()));
  const exact = all.some((o) => o.label.trim().toLowerCase() === term.toLowerCase());
  const showFilter = Boolean(quickAdd) || all.length > 8;

  return (
    <Controller
      name={name}
      render={({ field }) => {
        const values = (field.value as string[]) ?? [];
        const selected = new Set(values);
        const toggle = (value: string) => {
          field.onChange(selected.has(value) ? values.filter((v) => v !== value) : [...values, value]);
        };
        const add = async () => {
          if (!quickAdd || !term || adding) return;
          setAdding(true);
          setError(null);
          const result = await quickAdd(term);
          setAdding(false);
          if (!result.ok) {
            setError(result.error);
            return;
          }
          const option = result.data;
          setAdded((prev) => (prev.some((o) => o.value === option.value) ? prev : [...prev, option]));
          if (!selected.has(option.value)) field.onChange([...values, option.value]);
          setFilter("");
        };
        return (
          <div className="rounded-xl border bg-background p-3">
            {showFilter ? (
              <div className="mb-3 flex gap-2">
                <Input
                  id={inputId}
                  type="search"
                  value={filter}
                  onChange={(e) => {
                    setFilter(e.target.value);
                    setError(null);
                  }}
                  onKeyDown={(e) => {
                    // Enter adds the typed skill instead of submitting the whole form.
                    if (e.key === "Enter") {
                      e.preventDefault();
                      if (quickAdd && term && !exact) void add();
                    }
                  }}
                  placeholder={quickAdd ? "Search or type a new one…" : "Filter…"}
                  aria-label={quickAdd ? "Search or add" : "Filter options"}
                  maxLength={80}
                />
                {quickAdd && term && !exact ? (
                  <Button type="button" variant="outline" onClick={() => void add()} disabled={adding}>
                    {adding ? <Loader2 aria-hidden className="animate-spin" /> : <Plus aria-hidden />}
                    Add “{term}”
                  </Button>
                ) : null}
              </div>
            ) : null}
            {error ? (
              <p role="alert" className="mb-3 text-sm text-destructive">
                {error}
              </p>
            ) : null}
            {all.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {quickAdd ? "Nothing here yet. Type a name above to add one." : "Nothing to choose from yet."}
              </p>
            ) : (
              <ul className="flex flex-wrap gap-2" aria-label="Options">
                {shown.map((option) => {
                  const on = selected.has(option.value);
                  return (
                    <li key={option.value}>
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggle(option.value)}
                        className={cn(
                          "rounded-full border px-3 py-1 text-sm transition-colors",
                          on ? "border-primary bg-primary text-primary-foreground" : "hover:bg-accent",
                        )}
                      >
                        {option.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      }}
    />
  );
}

function LinksEditor({ name }: { name: string }) {
  const { register, formState } = useFormContext();
  const { fields, append, remove } = useFieldArray({ name });
  const values = (useWatch({ name }) as { label: string; url: string }[] | undefined) ?? [];
  const errors = formState.errors[name] as unknown as
    ({ label?: { message?: string }; url?: { message?: string } } | undefined)[] | undefined;

  return (
    <div className="grid gap-3">
      {fields.map((item, index) => {
        const rowErrors = errors?.[index];
        return (
          <div
            key={item.id}
            className="grid grid-cols-[auto_1fr] gap-2 sm:grid-cols-[auto_10rem_1fr_auto] sm:items-start"
          >
            <span className="mt-1.5 inline-flex size-7 items-center justify-center rounded-full bg-secondary text-foreground">
              <SocialIcon platform={detectPlatform(values[index]?.url ?? "")} className="size-3.5" />
            </span>
            <div>
              <Input
                {...register(`${name}.${index}.label`)}
                placeholder="LinkedIn"
                aria-label={`Link ${index + 1} label`}
                aria-invalid={Boolean(rowErrors?.label)}
              />
              {rowErrors?.label?.message ? (
                <p className="mt-1 text-xs text-destructive">{rowErrors.label.message}</p>
              ) : null}
            </div>
            <div className="col-span-2 sm:col-span-1">
              <Input
                {...register(`${name}.${index}.url`)}
                placeholder="https://linkedin.com/in/you"
                aria-label={`Link ${index + 1} address`}
                aria-invalid={Boolean(rowErrors?.url)}
              />
              {rowErrors?.url?.message ? (
                <p className="mt-1 text-xs text-destructive">{rowErrors.url.message}</p>
              ) : null}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Remove link ${index + 1}`}
              onClick={() => remove(index)}
            >
              <Trash2 aria-hidden />
            </Button>
          </div>
        );
      })}
      <div>
        <Button type="button" variant="outline" size="sm" onClick={() => append({ label: "", url: "" })}>
          <Plus aria-hidden /> Add link
        </Button>
      </div>
    </div>
  );
}

export function FieldControl({
  field,
  inputId,
  describedBy,
  invalid,
  options,
  isNew,
  savedValues,
}: ControlProps) {
  const { register, getValues } = useFormContext();
  const common = { id: inputId, "aria-describedby": describedBy, "aria-invalid": invalid || undefined };
  // Inputs are uncontrolled. Passing the starting value as defaultValue puts it in the
  // server HTML too, so fields are never blank while the page loads its scripts.
  const initial = getValues(field.name) as unknown;
  const text = typeof initial === "string" ? initial : "";

  switch (field.kind) {
    case "text":
    case "email":
    case "url":
      return (
        <Input {...common} type={field.kind} placeholder={field.placeholder} {...register(field.name)} />
      );
    case "slug":
      return (
        <>
          {isNew ? <SlugSync name={field.name} from={field.from} /> : null}
          <Input
            {...common}
            defaultValue={text}
            {...register(field.name)}
            spellCheck={false}
            autoCapitalize="none"
          />
        </>
      );
    case "textarea":
      return <Textarea {...common} rows={field.rows ?? 4} defaultValue={text} {...register(field.name)} />;
    case "number":
      return (
        <Input
          {...common}
          defaultValue={text}
          type="number"
          inputMode="numeric"
          min={field.min}
          max={field.max}
          {...register(field.name)}
        />
      );
    case "date":
      return <Input {...common} type="date" defaultValue={text} {...register(field.name)} />;
    case "checkbox":
      return (
        <input
          {...common}
          type="checkbox"
          defaultChecked={initial === true}
          className="size-4 rounded border-input accent-[var(--primary)]"
          {...register(field.name)}
        />
      );
    case "select":
      return (
        <select {...common} className={selectClass} defaultValue={text} {...register(field.name)}>
          {field.required ? null : <option value="">None</option>}
          {field.required && !options.length ? <option value="">Nothing to choose yet</option> : null}
          {field.required && options.length ? (
            <option value="" disabled>
              Choose…
            </option>
          ) : null}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
    case "status":
      return (
        <div
          role="radiogroup"
          aria-labelledby={`${inputId}-label`}
          className="inline-flex rounded-lg border bg-muted/40 p-1"
        >
          {(["draft", "published"] as const).map((value) => (
            <label
              key={value}
              className="cursor-pointer rounded-md px-3 py-1.5 text-sm has-[:checked]:bg-background has-[:checked]:font-medium has-[:checked]:shadow-xs has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/50"
            >
              <input
                type="radio"
                value={value}
                defaultChecked={initial === value}
                className="sr-only"
                {...register(field.name)}
              />
              {value === "draft" ? "Draft" : "Published"}
            </label>
          ))}
        </div>
      );
    case "multiselect":
      return (
        <MultiSelect
          name={field.name}
          options={options}
          inputId={inputId}
          quickAdd={field.quickAdd ? QUICK_ADD[field.quickAdd] : undefined}
        />
      );
    case "links":
      return <LinksEditor name={field.name} />;
    case "file":
      return (
        <Controller
          name={field.name}
          render={({ field: control }) => (
            <FileField
              id={inputId}
              bucket={field.bucket}
              folder={field.folder}
              accept={field.accept}
              image={field.image}
              value={(control.value as string) ?? ""}
              savedValue={(savedValues[field.name] as string) ?? ""}
              onChange={control.onChange}
              invalid={invalid}
              describedBy={describedBy}
            />
          )}
        />
      );
  }
}
