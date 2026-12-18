import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const saveResourceAction = vi.fn();
const replace = vi.fn();
const refresh = vi.fn();

vi.mock("../actions", () => ({
  saveResourceAction: (input: unknown) => saveResourceAction(input),
  deleteResourceAction: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace, refresh, push: vi.fn() }) }));

const { ResourceForm } = await import("./resource-form");

const options = {
  category_id: [{ value: "10000000-0000-4000-8000-000000000003", label: "Tools" }],
  icon: [],
};

describe("ResourceForm", () => {
  beforeEach(() => vi.clearAllMocks());

  it("fills the slug from the name and creates the item", async () => {
    saveResourceAction.mockResolvedValue({ ok: true, data: { id: "new-id", tags: [] } });
    const user = userEvent.setup();
    render(<ResourceForm resource="skills" id={null} values={null} options={options} />);

    await user.type(screen.getByLabelText(/^Name/), "Next.js App");
    expect(screen.getByLabelText(/^Slug/)).toHaveValue("next-js-app");
    await user.selectOptions(screen.getByLabelText(/^Category/), "Tools");
    await user.click(screen.getByRole("button", { name: "Create skill" }));

    await waitFor(() => expect(saveResourceAction).toHaveBeenCalled());
    expect(saveResourceAction.mock.calls[0]![0]).toMatchObject({
      resource: "skills",
      id: null,
      values: {
        name: "Next.js App",
        slug: "next-js-app",
        category_id: options.category_id[0]!.value,
        status: "draft",
      },
    });
    expect(replace).toHaveBeenCalledWith("/admin/skills/new-id?created=1");
  });

  it("shows client-side errors and does not submit", async () => {
    const user = userEvent.setup();
    render(<ResourceForm resource="skills" id={null} values={null} options={options} />);
    await user.click(screen.getByRole("button", { name: "Create skill" }));
    expect(await screen.findAllByText("This field is required.")).not.toHaveLength(0);
    expect(saveResourceAction).not.toHaveBeenCalled();
  });

  it("shows errors returned by the server next to the field", async () => {
    saveResourceAction.mockResolvedValue({
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: { slug: ["Another item already uses that value."] },
    });
    const user = userEvent.setup();
    render(
      <ResourceForm
        resource="skill-categories"
        id="10000000-0000-4000-8000-000000000003"
        values={{ name: "Tools", slug: "tools" }}
        options={{}}
      />,
    );
    await user.clear(screen.getByLabelText(/^Name/));
    await user.type(screen.getByLabelText(/^Name/), "Tooling");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(await screen.findByText("Another item already uses that value.")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Please fix the highlighted fields.");
    // Editing an existing item never rewrites its slug from the name.
    expect(screen.getByLabelText(/^Slug/)).toHaveValue("tools");
  });
});
