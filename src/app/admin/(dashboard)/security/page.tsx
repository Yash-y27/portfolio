import type { Metadata } from "next";
import { AdminPageHeader } from "@/modules/admin/components/page-header";
import { MfaSettings } from "@/modules/security/components/mfa-settings";
import { getMfaStatus } from "@/modules/security/service";

export const metadata: Metadata = { title: "Two-step sign-in" };

export default async function SecurityPage() {
  const status = await getMfaStatus();
  return (
    <>
      <AdminPageHeader
        title="Two-step sign-in"
        description="Protect the admin account with a code from an authenticator app."
      />
      <MfaSettings key={status.factorId ?? "off"} status={status} />
    </>
  );
}
