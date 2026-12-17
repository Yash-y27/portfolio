"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * False in the server HTML and true once React has hydrated. Admin forms disable
 * their submit button until then, because a submit before hydration would post
 * the form without the client-side handling (validation messages, results).
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
