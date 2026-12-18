"use client";

import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";

/** Shown when rendering fails. Never displays the underlying error. */
export default function PublicError({ retry }: { retry: () => void }) {
  return (
    <Container className="flex flex-col items-start gap-4 py-32" role="alert">
      <h1 className="text-3xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="text-muted-foreground">
        Please try again. If the problem continues, come back a little later.
      </p>
      <Button onClick={() => retry()} className="mt-2 rounded-full">
        Try again
      </Button>
    </Container>
  );
}
