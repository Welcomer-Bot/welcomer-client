import { describe, expect, it } from "vitest";
import { toSafePath } from "@/lib/safe-redirect";

describe("toSafePath", () => {
  it.each(["/", "/dashboard?tab=1"])("keeps %j", (path) => {
    expect(toSafePath(path)).toBe(path);
  });

  it.each([
    null,
    "dashboard",
    "https://evil.com",
    "//evil.com",
    "/\\evil.com",
    "/\t/evil.com",
    " /dashboard",
    `/${"a".repeat(200)}`,
  ])("rejects %j", (path) => {
    expect(toSafePath(path)).toBe("/");
  });

  it("accepts exactly 200 characters", () => {
    const path = `/${"a".repeat(199)}`;
    expect(toSafePath(path)).toBe(path);
  });

  it("returns the given fallback", () => {
    expect(toSafePath("//evil.com", "/home")).toBe("/home");
  });
});
