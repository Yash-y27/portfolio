import type { z } from "zod";
import { ok, toActionError, type ActionResult } from "@/lib/action-result";
import type { AdminContext } from "./require-admin";

type AdminActionDeps = {
  authorize: () => Promise<AdminContext>;
  revalidate?: (tags: readonly string[]) => void;
  log?: (error: unknown) => void;
};

/**
 * Builds an admin Server Action body that always runs the same steps, in order:
 * authorize -> validate input -> run -> revalidate cache tags -> safe result.
 * Authorization happens before the input is even parsed.
 */
export function createAdminAction<Schema extends z.ZodType, Output>(
  deps: AdminActionDeps,
  options: {
    schema: Schema;
    /** Cache tags to refresh after a successful run; a function can pick them from the input. */
    tags?: readonly string[] | ((input: z.output<Schema>, output: Output) => readonly string[]);
    run: (input: z.output<Schema>, ctx: AdminContext) => Promise<Output>;
  },
): (rawInput: unknown) => Promise<ActionResult<Output>> {
  return async (rawInput) => {
    try {
      const ctx = await deps.authorize();
      const input = options.schema.parse(rawInput);
      const output = await options.run(input, ctx);
      const tags = typeof options.tags === "function" ? options.tags(input, output) : (options.tags ?? []);
      if (tags.length) deps.revalidate?.(tags);
      return ok(output);
    } catch (error) {
      return toActionError(error, deps.log);
    }
  };
}
