"use client";

import { useCallback, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { ActionResult } from "@/lib/action-result";

/** Runs a Server Action, refreshes the page on success and keeps the last error. */
export function useActionRunner() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const runAction = useCallback(
    <T>(action: () => Promise<ActionResult<T>>, onSuccess?: (data: T) => void) =>
      new Promise<boolean>((resolve) => {
        startTransition(async () => {
          const result = await action();
          if (result.ok) {
            setError(null);
            onSuccess?.(result.data);
            router.refresh();
            resolve(true);
          } else {
            setError(result.error);
            resolve(false);
          }
        });
      }),
    [router],
  );

  return { pending, error, runAction, clearError: () => setError(null) };
}
