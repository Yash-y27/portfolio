import "server-only";
import { updateTag } from "next/cache";
import type { z } from "zod";
import type { ActionResult } from "@/lib/action-result";
import { requireAdmin } from "./index";
import { createAdminAction } from "./admin-action";
import type { AdminContext } from "./require-admin";

/** adminAction() wired to the real session and Next.js cache. Use this in modules. */
export function adminAction<Schema extends z.ZodType, Output>(options: {
  schema: Schema;
  tags?: readonly string[] | ((input: z.output<Schema>, output: Output) => readonly string[]);
  run: (input: z.output<Schema>, ctx: AdminContext) => Promise<Output>;
}): (rawInput: unknown) => Promise<ActionResult<Output>> {
  return createAdminAction(
    {
      authorize: requireAdmin,
      revalidate: (tags) => {
        // updateTag: read-your-own-writes, so the admin and the public site see the change at once.
        for (const tag of tags) updateTag(tag);
      },
    },
    options,
  );
}
