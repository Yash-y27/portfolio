"use server";

import { z } from "zod";
import { adminAction } from "@/lib/auth/admin-action.server";
import { removeMessage, setMessageStatus } from "./service";

// Messages are private: no public cache tag depends on them.

export const setMessageStatusAction = adminAction({
  schema: z.object({ id: z.guid(), status: z.enum(["new", "read", "archived"]) }),
  run: async (input, ctx) => setMessageStatus(ctx, input.id, input.status),
});

export const deleteMessageAction = adminAction({
  schema: z.object({ id: z.guid() }),
  run: async (input, ctx) => removeMessage(ctx, input.id),
});
