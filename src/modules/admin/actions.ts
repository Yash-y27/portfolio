"use server";

import { z } from "zod";
import { adminAction } from "@/lib/auth/admin-action.server";
import { RESOURCE_KEYS } from "./registry";
import { deleteResource, moveResource, saveResource, setResourceStatus } from "./service";

// Each action goes through adminAction(): it checks the session and the admin
// role first, validates the input with Zod, then refreshes the public cache tags.

const resource = z.enum(RESOURCE_KEYS);
const id = z.guid();

export const saveResourceAction = adminAction({
  schema: z.object({ resource, id: id.nullable(), values: z.record(z.string(), z.unknown()) }),
  run: async (input, ctx) => {
    const { id: savedId, def } = await saveResource(ctx, input.resource, input.id, input.values);
    return { id: savedId, tags: def.tags };
  },
  tags: (_input, output) => output.tags,
});

export const deleteResourceAction = adminAction({
  schema: z.object({ resource, id }),
  run: async (input, ctx) => {
    const def = await deleteResource(ctx, input.resource, input.id);
    return { tags: def.tags };
  },
  tags: (_input, output) => output.tags,
});

export const setResourceStatusAction = adminAction({
  schema: z.object({ resource, id, status: z.enum(["draft", "published"]) }),
  run: async (input, ctx) => {
    const def = await setResourceStatus(ctx, input.resource, input.id, input.status);
    return { tags: def.tags };
  },
  tags: (_input, output) => output.tags,
});

export const moveResourceAction = adminAction({
  schema: z.object({ resource, id, direction: z.enum(["up", "down"]) }),
  run: async (input, ctx) => {
    const def = await moveResource(ctx, input.resource, input.id, input.direction);
    return { tags: def.tags };
  },
  tags: (_input, output) => output.tags,
});
