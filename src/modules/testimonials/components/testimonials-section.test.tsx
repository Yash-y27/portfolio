import { render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";
import { ExperienceSection } from "@/modules/experience/components/experience-section";
import { ServicesSection } from "@/modules/services/components/services-section";
import { TestimonialsSection } from "./testimonials-section";

beforeAll(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_abcdefghijklmnopqrstuvwxyz";
  process.env.NEXT_PUBLIC_SITE_URL = "https://example.com";
});

const meta = (key: string) => ({ key, displayName: key, heading: key, subheading: null, index: 1 });

describe("new homepage sections", () => {
  it("renders testimonials with an accessible rating", () => {
    render(
      <TestimonialsSection
        config={{ limit: 6 }}
        meta={meta("testimonials")}
        data={[
          {
            id: "1",
            author_name: "Ada Lovelace",
            author_role: "Engineer",
            author_company: "Analytical",
            author_avatar_path: null,
            quote: "Great work.",
            rating: 4,
          },
        ]}
      />,
    );
    expect(screen.getByText("“Great work.”")).toBeInTheDocument();
    expect(screen.getByLabelText("Rated 4 out of 5")).toBeInTheDocument();
    expect(screen.getByText("Engineer, Analytical")).toBeInTheDocument();
    expect(screen.getByText("AL")).toBeInTheDocument();
  });

  it("renders experience with bullets and the employment type", () => {
    render(
      <ExperienceSection
        config={{ limit: 10 }}
        meta={meta("experience")}
        data={[
          {
            id: "1",
            company: "Acme",
            role: "Developer",
            employment_type: "contract",
            location: null,
            start_date: "2023-01-01",
            end_date: null,
            is_current: true,
            description: "Built A\nShipped B",
            logo_path: null,
          },
        ]}
      />,
    );
    expect(screen.getByRole("heading", { name: "Developer" })).toBeInTheDocument();
    expect(screen.getByText(/Acme · Contract/)).toBeInTheDocument();
    expect(screen.getByText("Jan 2023 – Present")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem").at(-1)).toHaveTextContent("Shipped B");
  });

  it("renders services as cards", () => {
    render(
      <ServicesSection
        config={{ limit: 6 }}
        meta={meta("services")}
        data={[{ id: "1", title: "APIs", slug: "apis", description: "Fast APIs.", icon: "server" }]}
      />,
    );
    expect(screen.getByRole("heading", { name: "APIs" })).toBeInTheDocument();
    expect(screen.getByText("Fast APIs.")).toBeInTheDocument();
  });
});
