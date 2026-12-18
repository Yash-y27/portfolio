import type { Tables } from "@/lib/supabase/types";

export type CertificationRow = Tables<"certifications">;
export type PublicCertification = Pick<
  CertificationRow,
  | "id"
  | "name"
  | "issuer"
  | "issue_date"
  | "expiry_date"
  | "credential_id"
  | "credential_url"
  | "image_path"
  | "document_path"
>;
