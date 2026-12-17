import { describe, expect, it } from "vitest";
import { contactFormSchema } from "./schema";

const valid = { name: "Ada", email: "ada@example.com", subject: "", message: "I would like to talk." };

describe("contactFormSchema", () => {
  it("accepts a valid message and trims fields", () => {
    const parsed = contactFormSchema.parse({ ...valid, name: "  Ada  " });
    expect(parsed.name).toBe("Ada");
  });

  it.each([
    ["name", { name: "" }, "Please enter your name"],
    ["email", { email: "nope" }, "Please enter a valid email address"],
    ["message", { message: "short" }, "Please write at least 10 characters"],
    ["message", { message: "x".repeat(5001) }, "Please use at most 5000 characters"],
    ["subject", { subject: "x".repeat(201) }, "Please use at most 200 characters"],
  ])("rejects an invalid %s", (field, override, message) => {
    const result = contactFormSchema.safeParse({ ...valid, ...override });
    expect(result.success).toBe(false);
    expect(result.error?.issues.find((i) => i.path[0] === field)?.message).toBe(message);
  });
});
