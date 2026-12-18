import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContactForm } from "./contact-form";

function mockFetch(status: number, body: unknown) {
  const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

async function fillValid() {
  await userEvent.type(screen.getByLabelText("Name"), "Ada");
  await userEvent.type(screen.getByLabelText("Email"), "ada@example.com");
  await userEvent.type(screen.getByLabelText("Message"), "I would like to talk about a project.");
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("ContactForm", () => {
  it("shows field errors and does not submit invalid input", async () => {
    const fetchMock = mockFetch(200, { ok: true });
    render(<ContactForm />);
    await userEvent.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByText("Please enter your name")).toBeInTheDocument();
    expect(screen.getByText("Please enter a valid email address")).toBeInTheDocument();
    expect(screen.getByLabelText("Name")).toHaveAttribute("aria-invalid", "true");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("submits valid input and shows a confirmation", async () => {
    const fetchMock = mockFetch(200, { ok: true });
    render(<ContactForm />);
    await fillValid();
    await userEvent.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Message sent");
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe("/api/contact");
    expect(JSON.parse(init.body)).toMatchObject({ name: "Ada", email: "ada@example.com" });
  });

  it("shows the server's message when the request is rate limited", async () => {
    mockFetch(429, { ok: false, error: "You have sent several messages recently." });
    render(<ContactForm />);
    await fillValid();
    await userEvent.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByText("You have sent several messages recently.")).toBeInTheDocument();
  });

  it("shows a generic error when the network fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    render(<ContactForm />);
    await fillValid();
    await userEvent.click(screen.getByRole("button", { name: "Send message" }));
    await waitFor(() => expect(screen.getByText(/could not be sent/)).toBeInTheDocument());
  });
});
