import { render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";
import { CertificationsSection } from "./certifications-section";

beforeAll(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_abcdefghijklmnopqrstuvwxyz";
  process.env.NEXT_PUBLIC_SITE_URL = "https://example.com";
});

const meta = {
  key: "certifications",
  displayName: "Certifications",
  heading: "Certifications",
  subheading: null,
  index: 4,
};

describe("CertificationsSection", () => {
  it("shows issuer, dates, credential id and links", () => {
    render(
      <CertificationsSection
        config={{ limit: 9 }}
        meta={meta}
        data={[
          {
            id: "1",
            name: "Cloud Practitioner",
            issuer: "Cloud Academy",
            issue_date: "2025-04-10",
            expiry_date: "2028-04-10",
            credential_id: "ABC-123",
            credential_url: "https://example.com/verify",
            image_path: null,
            document_path: "certs/cloud.pdf",
          },
          {
            id: "2",
            name: "Databases",
            issuer: "Online U",
            issue_date: "2024-06-20",
            expiry_date: null,
            credential_id: null,
            credential_url: null,
            image_path: null,
            document_path: null,
          },
        ]}
      />,
    );
    expect(screen.getByRole("heading", { name: "Cloud Practitioner" })).toBeInTheDocument();
    expect(screen.getByText("Apr 2025")).toBeInTheDocument();
    expect(screen.getByText("Apr 2028")).toBeInTheDocument();
    expect(screen.getByText("ABC-123")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Verify credential for Cloud Practitioner/ })).toHaveAttribute(
      "href",
      "https://example.com/verify",
    );
    expect(screen.getByRole("link", { name: /View certificate for Cloud Practitioner/ })).toHaveAttribute(
      "href",
      "https://example.supabase.co/storage/v1/object/public/documents/certs/cloud.pdf",
    );
    // The second certificate has no expiry and no links.
    expect(screen.getAllByText("Expires")).toHaveLength(1);
    expect(screen.queryByRole("link", { name: /for Databases/ })).not.toBeInTheDocument();
  });
});
