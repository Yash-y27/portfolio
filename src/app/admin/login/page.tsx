import type { Metadata } from "next";
import { LoginForm } from "@/modules/auth/components/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main id="main" className="flex min-h-dvh items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm rounded-3xl border bg-card p-8 shadow-card">
        <div className="mb-8">
          <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground">
            A
          </span>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight">Sign in to admin</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Manage the content of your portfolio.</p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
