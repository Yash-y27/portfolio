"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { contactFormSchema, type ContactFormInput, type ContactFormValues } from "../schema";

type Status = { kind: "idle" } | { kind: "sent" } | { kind: "error"; message: string };

const FALLBACK_ERROR = "Your message could not be sent. Please try again in a moment.";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="text-sm text-destructive">
      {message}
    </p>
  );
}

export function ContactForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormInput, unknown, ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: { name: "", email: "", subject: "", message: "", website: "" },
  });

  async function onSubmit(values: ContactFormValues) {
    setStatus({ kind: "idle" });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
      });
      const body: { ok: boolean; error?: string; fieldErrors?: Record<string, string[]> } = await response
        .json()
        .catch(() => ({ ok: false }));
      if (response.ok && body.ok) {
        reset();
        setStatus({ kind: "sent" });
        return;
      }
      for (const [field, messages] of Object.entries(body.fieldErrors ?? {})) {
        if (field in values && messages[0]) {
          setError(field as keyof ContactFormValues, { message: messages[0] });
        }
      }
      setStatus({ kind: "error", message: body.error ?? FALLBACK_ERROR });
    } catch {
      setStatus({ kind: "error", message: FALLBACK_ERROR });
    }
  }

  if (status.kind === "sent") {
    return (
      <div
        role="status"
        className="flex flex-col items-start gap-3 rounded-3xl border bg-card p-8 shadow-card"
      >
        <CheckCircle2 aria-hidden className="size-8 text-brand" />
        <h3 className="text-xl font-semibold">Message sent</h3>
        <p className="text-muted-foreground">
          Thank you for getting in touch. I will reply as soon as I can.
        </p>
        <Button variant="outline" className="mt-2 rounded-full" onClick={() => setStatus({ kind: "idle" })}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      aria-label="Contact form"
      className="grid gap-5 rounded-3xl border bg-card p-6 shadow-card sm:grid-cols-2 sm:p-8"
    >
      <div className="grid gap-2">
        <Label htmlFor="contact-name">Name</Label>
        <Input
          id="contact-name"
          autoComplete="name"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "contact-name-error" : undefined}
          {...register("name")}
        />
        <FieldError id="contact-name-error" message={errors.name?.message} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="contact-email">Email</Label>
        <Input
          id="contact-email"
          type="email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "contact-email-error" : undefined}
          {...register("email")}
        />
        <FieldError id="contact-email-error" message={errors.email?.message} />
      </div>
      <div className="grid gap-2 sm:col-span-2">
        <Label htmlFor="contact-subject">
          Subject <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Input
          id="contact-subject"
          aria-invalid={Boolean(errors.subject)}
          aria-describedby={errors.subject ? "contact-subject-error" : undefined}
          {...register("subject")}
        />
        <FieldError id="contact-subject-error" message={errors.subject?.message} />
      </div>
      <div className="grid gap-2 sm:col-span-2">
        <Label htmlFor="contact-message">Message</Label>
        <Textarea
          id="contact-message"
          rows={6}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
          {...register("message")}
        />
        <FieldError id="contact-message-error" message={errors.message?.message} />
      </div>

      {/* Honeypot: off-screen and skipped by keyboard and screen readers. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <div className="flex flex-col-reverse gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p aria-live="polite" className="text-sm text-destructive">
          {status.kind === "error" ? status.message : null}
        </p>
        <Button type="submit" size="lg" disabled={isSubmitting} className="h-12 rounded-full px-6">
          {isSubmitting ? <Loader2 aria-hidden className="animate-spin" /> : <Send aria-hidden />}
          {isSubmitting ? "Sending…" : "Send message"}
        </Button>
      </div>
    </form>
  );
}
