import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import PublicError from "./(public)/error";
import PublicNotFound from "./(public)/not-found";
import AdminError from "./admin/(dashboard)/error";
import AdminLoading from "./admin/(dashboard)/loading";

const secret = Object.assign(new Error('relation "admin_profiles" password=hunter2'), { digest: "abc" });

describe("error and loading states", () => {
  it("public error page offers a retry and never shows the error", async () => {
    const retry = vi.fn();
    render(<PublicError retry={retry} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong");
    expect(document.body).not.toHaveTextContent("hunter2");
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it("admin error page offers a retry and hides the error details", async () => {
    const retry = vi.fn();
    render(<AdminError error={secret} retry={retry} />);
    expect(screen.getByRole("heading", { name: "Something went wrong" })).toBeInTheDocument();
    expect(document.body).not.toHaveTextContent("hunter2");
    expect(document.body).not.toHaveTextContent("admin_profiles");
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it("public 404 links back home", () => {
    render(<PublicNotFound />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("could not be found");
    expect(screen.getByRole("link", { name: "Back to home" })).toHaveAttribute("href", "/");
  });

  it("admin loading state is announced as busy", () => {
    const { container } = render(<AdminLoading />);
    expect(container.firstElementChild).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("Loading…")).toBeInTheDocument();
  });
});
