import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { detectPlatform, SocialIcon } from "./social-icon";

describe("detectPlatform", () => {
  it.each([
    ["https://www.linkedin.com/in/someone", "linkedin"],
    ["https://in.linkedin.com/in/someone", "linkedin"],
    ["https://instagram.com/someone", "instagram"],
    ["https://www.facebook.com/someone", "facebook"],
    ["https://twitter.com/someone", "x"],
    ["https://x.com/someone", "x"],
    ["https://youtu.be/abc", "youtube"],
    ["https://github.com/someone", "github"],
    ["https://example.com", "website"],
    ["https://notlinkedin.com/x", "website"],
    ["not a url", "website"],
  ])("%s -> %s", (url, platform) => {
    expect(detectPlatform(url)).toBe(platform);
  });
});

describe("SocialIcon", () => {
  it("renders a decorative svg for every platform", () => {
    for (const platform of ["linkedin", "instagram", "facebook", "x", "website"] as const) {
      const { container, unmount } = render(<SocialIcon platform={platform} className="size-4" />);
      const svg = container.querySelector("svg");
      expect(svg, platform).not.toBeNull();
      expect(svg).toHaveAttribute("aria-hidden");
      unmount();
    }
  });
});
