import { render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";
import type { Profile } from "../types";
import { heroConfigSchema } from "../schema";
import { HeroSection, splitHeadline } from "./hero-section";

beforeAll(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_abcdefghijklmnopqrstuvwxyz";
  process.env.NEXT_PUBLIC_SITE_URL = "https://example.com";
});

const profile: Profile = {
  id: "p",
  singleton: true,
  admin_id: null,
  full_name: "Ada Lovelace",
  headline: "Full-Stack Developer",
  tagline: "I build things.",
  bio: null,
  location: "London",
  public_email: null,
  avatar_path: null,
  resume_path: "cv.pdf",
  availability_status: "Open to work",
  created_at: "",
  updated_at: "",
};

const meta = { key: "hero", displayName: "Hero", heading: null, subheading: null, index: 0 };

describe("splitHeadline", () => {
  it("separates the last word for the accent", () => {
    expect(splitHeadline("Full-Stack Developer")).toEqual({ lead: "Full-Stack", accent: "Developer" });
    expect(splitHeadline("Designer")).toEqual({ lead: "", accent: "Designer" });
  });
});

describe("HeroSection", () => {
  it("renders the profile from the database with one h1", () => {
    // Old configs may still carry "highlights"; they are ignored.
    const config = heroConfigSchema.parse({ highlights: [{ value: "5+", label: "Years" }] });
    render(<HeroSection data={{ profile }} config={config} meta={meta} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Full-Stack Developer");
    expect(screen.getByText("Open to work")).toBeInTheDocument();
    expect(screen.queryByText("5+")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Download résumé/ })).toHaveAttribute(
      "href",
      "https://example.supabase.co/storage/v1/object/public/documents/cv.pdf",
    );
  });

  it("hides the résumé button when configured off", () => {
    const config = heroConfigSchema.parse({ showResumeButton: false });
    render(<HeroSection data={{ profile }} config={config} meta={meta} />);
    expect(screen.queryByRole("link", { name: /résumé/ })).not.toBeInTheDocument();
  });

  it("renders nothing without a profile", () => {
    const { container } = render(
      <HeroSection data={{ profile: null }} config={heroConfigSchema.parse({})} meta={meta} />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
