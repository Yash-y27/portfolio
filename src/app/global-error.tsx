"use client";

import "./globals.css";

/** Last-resort error page when the root layout itself fails. Never shows the error. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh items-center justify-center px-4 font-sans">
        <title>Something went wrong</title>
        <main role="alert" className="grid max-w-md gap-4 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">Something went wrong</h1>
          <p className="text-muted-foreground">Please try again in a moment.</p>
          <button
            type="button"
            onClick={() => retry()}
            className="mx-auto rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
