"use client";

import { useActionState } from "react";
import { KeyRound, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useHydrated } from "@/lib/use-hydrated";
import { signOutAction, verifyMfaAction, type VerifyState } from "../actions";

export function VerifyForm() {
  const [state, formAction, pending] = useActionState<VerifyState, FormData>(verifyMfaAction, {});
  const hydrated = useHydrated();

  return (
    <div className="grid gap-4">
      <form
        action={(formData) => {
          formData.set("next", new URLSearchParams(window.location.search).get("next") ?? "");
          formAction(formData);
        }}
        className="grid gap-5"
        noValidate
      >
        {state.error ? (
          <p
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
          >
            {state.error}
          </p>
        ) : null}
        <div className="grid gap-2">
          <Label htmlFor="code">Authenticator code</Label>
          <Input
            id="code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            placeholder="123456"
            className="text-center font-mono text-lg tracking-[0.4em]"
            required
            autoFocus
          />
        </div>
        <Button type="submit" size="lg" disabled={pending || !hydrated}>
          {pending ? <Loader2 aria-hidden className="animate-spin" /> : <KeyRound aria-hidden />}
          {pending ? "Checking…" : "Verify"}
        </Button>
      </form>
      <form action={signOutAction}>
        <Button type="submit" variant="ghost" className="w-full">
          Use a different account
        </Button>
      </form>
    </div>
  );
}
