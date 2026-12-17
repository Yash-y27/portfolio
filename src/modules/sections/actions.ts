"use server";

import { z } from "zod";
import { adminAction } from "@/lib/auth/admin-action.server";
import {
  addSection,
  removeSection,
  reorderSections,
  setSectionEnabled,
  updateSection,
} from "./admin-service";
import { SECTIONS_TAG } from "./service";

const tags = [SECTIONS_TAG];

export const updateSectionAction = adminAction({
  // The full shape is checked inside updateSection(), which also checks the settings JSON.
  schema: z.record(z.string(), z.unknown()),
  run: async (input, ctx) => updateSection(ctx, input),
  tags,
});

export const setSectionEnabledAction = adminAction({
  schema: z.object({ id: z.guid(), enabled: z.boolean() }),
  run: async (input, ctx) => setSectionEnabled(ctx, input.id, input.enabled),
  tags,
});

export const reorderSectionsAction = adminAction({
  schema: z.object({ ids: z.array(z.guid()).min(1).max(50) }),
  run: async (input, ctx) => reorderSections(ctx, input.ids),
  tags,
});

export const addSectionAction = adminAction({
  schema: z.object({ key: z.string().regex(/^[a-z][a-z0-9_]{1,40}$/) }),
  run: async (input, ctx) => addSection(ctx, input.key),
  tags,
});

export const removeSectionAction = adminAction({
  schema: z.object({ id: z.guid() }),
  run: async (input, ctx) => removeSection(ctx, input.id),
  tags,
});
