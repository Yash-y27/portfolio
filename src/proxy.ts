import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Run on admin pages and the auth callback only; public pages need no session.
  matcher: ["/admin/:path*", "/auth/:path*"],
};
