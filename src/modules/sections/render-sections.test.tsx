import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { defineSection, type SectionProps } from "./define-section";
import { loadAndRenderSections } from "./render-sections";
import type { ResolvedSection } from "./resolve";

function Echo({ data, meta }: SectionProps<string[], object>) {
  return (
    <p>
      {meta.index}:{meta.key}:{data.join(",")}
    </p>
  );
}

function section(key: string, load: () => Promise<string[]>): ResolvedSection {
  return {
    definition: defineSection<string[], object>({
      key,
      configSchema: z.object({}),
      load,
      Component: Echo,
      isEmpty: (data) => data.length === 0,
      showInNav: true,
    }),
    config: {},
    meta: { key, displayName: key, heading: null, subheading: null, index: 0 },
  };
}

describe("loadAndRenderSections", () => {
  it("renders loaded sections in order and numbers them after the hero", async () => {
    const rendered = await loadAndRenderSections([
      section("hero", async () => ["me"]),
      section("projects", async () => ["a", "b"]),
      section("skills", async () => ["ts"]),
    ]);
    render(
      <>
        {rendered.map((r) => (
          <div key={r.key}>{r.node}</div>
        ))}
      </>,
    );
    expect(screen.getByText("0:hero:me")).toBeInTheDocument();
    expect(screen.getByText("1:projects:a,b")).toBeInTheDocument();
    expect(screen.getByText("2:skills:ts")).toBeInTheDocument();
  });

  it("leaves out empty sections and sections whose loader fails", async () => {
    const log = vi.fn();
    const rendered = await loadAndRenderSections(
      [
        section("projects", async () => []),
        section("education", async () => Promise.reject(new Error("db down"))),
        section("skills", async () => ["ts"]),
      ],
      log,
    );
    expect(rendered.map((r) => r.key)).toEqual(["skills"]);
    expect(log).toHaveBeenCalledWith(expect.stringContaining('"education"'), expect.any(Error));
  });
});
