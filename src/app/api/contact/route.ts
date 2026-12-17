import { NextResponse, type NextRequest } from "next/server";
import { toActionError } from "@/lib/action-result";
import { serverEnv } from "@/lib/env.server";
import { createPublicSupabase } from "@/lib/supabase/public";
import { getClientIp, hashIp } from "@/modules/contact/client-ip";
import { contactFormSchema } from "@/modules/contact/schema";
import { submitContactMessage } from "@/modules/contact/service";

const MAX_BODY_BYTES = 16 * 1024;

function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === request.nextUrl.host;
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return NextResponse.json({ ok: false, error: "Unsupported content type" }, { status: 415 });
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, error: "Message too large" }, { status: 413 });
  }

  try {
    const input = contactFormSchema.parse(JSON.parse(raw));
    const ipHash = hashIp(getClientIp(request.headers), serverEnv().CONTACT_IP_SALT);
    await submitContactMessage(createPublicSupabase(), input, ipHash);
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ ok: false, error: "Invalid request body" }, { status: 400 });
    }
    const result = toActionError(error);
    const status =
      !result.ok && result.code === "VALIDATION"
        ? 400
        : !result.ok && result.code === "RATE_LIMITED"
          ? 429
          : 500;
    return NextResponse.json(result, { status });
  }
}
