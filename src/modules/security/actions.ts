"use server";

import { z } from "zod";
import { adminAction } from "@/lib/auth/admin-action.server";
import { confirmEnrollment, disableMfa, startEnrollment } from "./service";

// Two-step sign-in changes no public content, so there are no cache tags.

const code = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "Enter the 6-digit code from your authenticator app.");

export const startMfaEnrollmentAction = adminAction({
  schema: z.object({}),
  run: async (_input, ctx) => startEnrollment(ctx),
});

export const confirmMfaEnrollmentAction = adminAction({
  schema: z.object({ factorId: z.guid(), code }),
  run: async (input, ctx) => confirmEnrollment(ctx, input.factorId, input.code),
});

export const disableMfaAction = adminAction({
  schema: z.object({ factorId: z.guid(), code }),
  run: async (input, ctx) => disableMfa(ctx, input.factorId, input.code),
});
