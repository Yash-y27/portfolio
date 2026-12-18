"use server";

import { z } from "zod";
import { adminAction } from "@/lib/auth/admin-action.server";
import { quickAddSkill } from "./admin-service";

/** Adds a skill by name from the project form ("Java", ".NET", ...). */
export const quickAddSkillAction = adminAction({
  schema: z.object({ name: z.string().trim().min(1, "Type a skill name.").max(80) }),
  run: async (input, ctx) => quickAddSkill(ctx, input.name.replace(/\s+/g, " ")),
  tags: ["skills", "projects"],
});
