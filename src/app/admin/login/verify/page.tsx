import type { Metadata } from "next";
import { VerifyForm } from "@/modules/auth/components/verify-form";

export const metadata: Metadata = { title: "Two-step sign-in" };

export default function VerifyPage() {
  return (
    <main id="main" className="flex min-h-dvh items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm rounded-3xl border bg-card p-8 shadow-card">
        <div className="mb-8">
          <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground">
            A
          </span>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight">Enter your code</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Open your authenticator app and enter the 6-digit code for this site.
          </p>
        </div>
        <VerifyForm />
      </div>
    </main>
  );
}
