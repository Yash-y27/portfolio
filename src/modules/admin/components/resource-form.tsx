"use client";

import { useEffect, useState } from "react";
import { FormProvider, useForm, type FieldValues, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useHydrated } from "@/lib/use-hydrated";
import { cn } from "@/lib/utils";
import { deleteResourceAction, saveResourceAction } from "../actions";
import { emptyFormValues } from "../form-values";
import { getResource } from "../registry";
import type { FieldDef, SelectOption } from "../types";
import { ConfirmDelete } from "./confirm-delete";
import { FieldControl } from "./field-control";

type ResourceFormProps = {
  resource: string;
  id: string | null;
  values: Record<string, unknown> | null;
  options: Record<string, SelectOption[]>;
  /** Shown once after a new item is created and the page moves to its edit URL. */
  justCreated?: boolean;
};

function errorMessage(errors: FieldValues, name: string): string | undefined {
  const error = errors[name] as { message?: unknown } | undefined;
  return typeof error?.message === "string" ? error.message : undefined;
}

export function ResourceForm({ resource, id, values, options, justCreated }: ResourceFormProps) {
  const def = getResource(resource);
  if (!def) throw new Error(`Unknown resource ${resource}`);
  const router = useRouter();
  const hydrated = useHydrated();
  const isNew = id === null && !def.singleton;
  const initial = values ?? emptyFormValues(def);
  const [savedValues, setSavedValues] = useState(initial);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(justCreated ? `${def.singular} created.` : null);

  const form = useForm<FieldValues>({
    // raw: submit what the user typed; the Server Action parses it again with the same schema.
    resolver: zodResolver(def.schema, undefined, { raw: true }) as Resolver<FieldValues>,
    defaultValues: initial,
    mode: "onTouched",
  });
  const { formState, handleSubmit, setError, reset } = form;

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!formState.isDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [formState.isDirty]);

  const onSubmit = handleSubmit(async (input) => {
    setFormError(null);
    setNotice(null);
    const result = await saveResourceAction({ resource, id, values: input });
    if (!result.ok) {
      for (const [path, messages] of Object.entries(result.fieldErrors ?? {})) {
        const name = path.replace(/^values\./, "");
        if (name !== "_form") setError(name, { message: messages[0] });
      }
      setFormError(result.error);
      return;
    }
    if (isNew) {
      router.replace(`/admin/${resource}/${result.data.id}?created=1`);
      return;
    }
    reset(input);
    setSavedValues(input);
    setNotice("Changes saved.");
    router.refresh();
  });

  const fieldIds = (field: FieldDef) => {
    const inputId = `field-${field.name}`;
    return { inputId, helpId: `${inputId}-help`, errorId: `${inputId}-error` };
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit} noValidate className="grid gap-6">
        <div aria-live="polite">
          {formError ? (
            <p
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
            >
              {formError}
            </p>
          ) : notice ? (
            <p className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              <CheckCircle2 aria-hidden className="size-4" /> {notice}
            </p>
          ) : null}
        </div>

        <div className="grid gap-x-6 gap-y-5 rounded-2xl border bg-background p-5 sm:grid-cols-2 sm:p-7">
          {def.fields.map((field) => {
            const { inputId, helpId, errorId } = fieldIds(field);
            const message = errorMessage(formState.errors, field.name);
            const describedBy =
              [field.help ? helpId : null, message ? errorId : null].filter(Boolean).join(" ") || undefined;
            const isCheckbox = field.kind === "checkbox";
            return (
              <div
                key={field.name}
                className={cn(
                  "grid content-start gap-2",
                  (field.wide || field.kind === "multiselect" || field.kind === "links") && "sm:col-span-2",
                  isCheckbox && "flex flex-row-reverse items-center justify-end gap-3 self-center",
                )}
              >
                <Label htmlFor={field.kind === "status" ? undefined : inputId} id={`${inputId}-label`}>
                  {field.label}
                  {field.required ? (
                    <span aria-hidden className="text-destructive">
                      *
                    </span>
                  ) : null}
                </Label>
                <FieldControl
                  field={field}
                  inputId={inputId}
                  describedBy={describedBy}
                  invalid={Boolean(message)}
                  options={options[field.name] ?? []}
                  isNew={isNew}
                  savedValues={savedValues}
                />
                {field.help && !isCheckbox ? (
                  <p id={helpId} className="text-xs text-muted-foreground">
                    {field.help}
                  </p>
                ) : null}
                {message ? (
                  <p id={errorId} className="text-sm text-destructive">
                    {message}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="sticky bottom-0 -mx-4 flex items-center justify-between gap-3 border-t bg-muted/80 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border">
          <div>
            {id && !def.singleton ? (
              <ConfirmDelete
                itemLabel={String(values?.[def.display.title] ?? def.singular)}
                onConfirm={async () => {
                  const result = await deleteResourceAction({ resource, id });
                  if (!result.ok) {
                    setFormError(result.error);
                    return false;
                  }
                  reset(undefined, { keepValues: true });
                  router.replace(`/admin/${resource}`);
                  return true;
                }}
              />
            ) : null}
          </div>
          <div className="flex items-center gap-3">
            {formState.isDirty ? (
              <span className="hidden text-sm text-muted-foreground sm:inline">Unsaved changes</span>
            ) : null}
            <Button type="submit" disabled={formState.isSubmitting || !hydrated}>
              {formState.isSubmitting ? (
                <Loader2 aria-hidden className="animate-spin" />
              ) : (
                <Save aria-hidden />
              )}
              {isNew ? `Create ${def.singular.toLowerCase()}` : "Save changes"}
            </Button>
          </div>
        </div>
      </form>
    </FormProvider>
  );
}
