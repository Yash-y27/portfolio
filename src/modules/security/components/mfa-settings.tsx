"use client";

import { useState } from "react";
import { KeyRound, Loader2, ShieldCheck, ShieldOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatShortDate } from "@/lib/format";
import { useActionRunner } from "@/modules/admin/components/use-action-runner";
import { confirmMfaEnrollmentAction, disableMfaAction, startMfaEnrollmentAction } from "../actions";
import type { MfaEnrollment, MfaStatus } from "../service";

function CodeInput({ id }: { id: string }) {
  return (
    <Input
      id={id}
      name="code"
      inputMode="numeric"
      autoComplete="one-time-code"
      pattern="[0-9]{6}"
      maxLength={6}
      placeholder="123456"
      className="max-w-48 text-center font-mono text-lg tracking-[0.4em]"
      required
    />
  );
}

function ErrorText({ error }: { error: string | null }) {
  if (!error) return null;
  return (
    <p
      role="alert"
      className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
    >
      {error}
    </p>
  );
}

export function MfaSettings({ status }: { status: MfaStatus }) {
  const { pending, error, runAction, clearError } = useActionRunner();
  const [enrollment, setEnrollment] = useState<MfaEnrollment | null>(null);

  if (status.enabled && status.factorId) {
    const factorId = status.factorId;
    return (
      <section aria-labelledby="mfa-on" className="grid max-w-xl gap-5 rounded-xl border bg-card p-6">
        <div className="flex items-start gap-3">
          <ShieldCheck aria-hidden className="mt-0.5 size-5 text-primary" />
          <div className="grid gap-1">
            <h2 id="mfa-on" className="font-medium">
              Two-step sign-in is on
            </h2>
            <p className="text-sm text-muted-foreground">
              Signing in needs your password and a code from your authenticator app
              {status.createdAt ? `, added ${formatShortDate(status.createdAt)}` : ""}.
            </p>
          </div>
        </div>
        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            const code = String(new FormData(event.currentTarget).get("code") ?? "");
            void runAction(() => disableMfaAction({ factorId, code }));
          }}
        >
          <ErrorText error={error} />
          <Label htmlFor="disable-code">To turn it off, enter a current code</Label>
          <div className="flex flex-wrap gap-3">
            <CodeInput id="disable-code" />
            <Button type="submit" variant="outline" disabled={pending}>
              {pending ? <Loader2 aria-hidden className="animate-spin" /> : <ShieldOff aria-hidden />}
              Turn off
            </Button>
          </div>
        </form>
      </section>
    );
  }

  if (!enrollment) {
    return (
      <section aria-labelledby="mfa-off" className="grid max-w-xl gap-5 rounded-xl border bg-card p-6">
        <div className="grid gap-1">
          <h2 id="mfa-off" className="font-medium">
            Two-step sign-in is off
          </h2>
          <p className="text-sm text-muted-foreground">
            Add an authenticator app (such as 1Password, Google Authenticator or Authy). After that, signing
            in also needs a 6-digit code from the app, so a leaked password alone is not enough.
          </p>
        </div>
        <ErrorText error={error} />
        <div>
          <Button
            type="button"
            disabled={pending}
            onClick={() => void runAction(() => startMfaEnrollmentAction({}), setEnrollment)}
          >
            {pending ? <Loader2 aria-hidden className="animate-spin" /> : <KeyRound aria-hidden />}
            Set up authenticator app
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="mfa-setup" className="grid max-w-xl gap-5 rounded-xl border bg-card p-6">
      <div className="grid gap-1">
        <h2 id="mfa-setup" className="font-medium">
          Scan this code with your authenticator app
        </h2>
        <p className="text-sm text-muted-foreground">
          Then enter the 6-digit code the app shows. Two-step sign-in turns on once the code is accepted.
        </p>
      </div>
      {/* The QR code is an SVG data URL made by Supabase Auth; next/image adds nothing here. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={enrollment.qrCode}
        alt="QR code for your authenticator app"
        width={180}
        height={180}
        className="rounded-lg border bg-white p-2"
      />
      <div className="grid gap-1 text-sm">
        <p className="text-muted-foreground">Can&apos;t scan? Enter this key in the app instead:</p>
        <code data-testid="mfa-secret" className="font-mono break-all select-all">
          {enrollment.secret}
        </code>
      </div>
      <form
        className="grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          const code = String(new FormData(event.currentTarget).get("code") ?? "");
          void runAction(() => confirmMfaEnrollmentAction({ factorId: enrollment.factorId, code }));
        }}
      >
        <ErrorText error={error} />
        <Label htmlFor="enroll-code">Code from the app</Label>
        <div className="flex flex-wrap gap-3">
          <CodeInput id="enroll-code" />
          <Button type="submit" disabled={pending}>
            {pending ? <Loader2 aria-hidden className="animate-spin" /> : <ShieldCheck aria-hidden />}
            Turn on
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={pending}
            onClick={() => {
              clearError();
              setEnrollment(null);
            }}
          >
            Cancel
          </Button>
        </div>
      </form>
    </section>
  );
}
