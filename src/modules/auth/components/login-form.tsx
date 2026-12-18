"use client";

import { useActionState, useSyncExternalStore } from "react";
import { Loader2, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useHydrated } from "@/lib/use-hydrated";
import { signInAction, type LoginState } from "../actions";

const NOTICES: Record<string, string> = {
  forbidden: "This account has no admin access. Sign in with the owner account.",
};

const noSubscribe = () => () => {};
const readQuery = (name: string) => () => new URLSearchParams(window.location.search).get(name);

/**
 * The page around this form is fully static, so the form never re-mounts while
 * someone is typing. The ?next= and ?error= values are read in the browser; the
 * server action checks ?next= again before redirecting.
 */
export function LoginForm() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(signInAction, {});
  const hydrated = useHydrated();
  const errorParam = useSyncExternalStore(noSubscribe, readQuery("error"), () => null);
  const message = state.error ?? (errorParam ? NOTICES[errorParam] : undefined);

  return (
    <form
      action={(formData) => {
        formData.set("next", new URLSearchParams(window.location.search).get("next") ?? "");
        formAction(formData);
      }}
      className="grid gap-5"
      noValidate
    >
      {message ? (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
        >
          {message}
        </p>
      ) : null}
      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          aria-invalid={Boolean(state.fieldErrors?.email)}
          aria-describedby={state.fieldErrors?.email ? "email-error" : undefined}
        />
        {state.fieldErrors?.email ? (
          <p id="email-error" className="text-sm text-destructive">
            {state.fieldErrors.email}
          </p>
        ) : null}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={Boolean(state.fieldErrors?.password)}
          aria-describedby={state.fieldErrors?.password ? "password-error" : undefined}
        />
        {state.fieldErrors?.password ? (
          <p id="password-error" className="text-sm text-destructive">
            {state.fieldErrors.password}
          </p>
        ) : null}
      </div>
      <Button type="submit" size="lg" disabled={pending || !hydrated}>
        {pending ? <Loader2 aria-hidden className="animate-spin" /> : <LockKeyhole aria-hidden />}
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
