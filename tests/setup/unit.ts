import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// `server-only` throws outside a React Server environment; tests import server code directly.
vi.mock("server-only", () => ({}));

afterEach(() => {
  cleanup();
});
