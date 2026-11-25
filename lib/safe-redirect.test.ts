import { describe, expect, it } from "vitest";
import { toSafePath } from "@/lib/safe-redirect";

describe("toSafePath", () => {
  it.each(["/", "/dashboard", "/a?b=c", "/a#b"])("keeps %j", (path) => {
    expect(toSafePath(path)).toBe(path);
  });

  // Encoded slashes stay a path on the same origin: browsers never decode them into a host
  it("keeps encoded slashes", () => {
    expect(toSafePath("/%2F%2Fevil.com")).toBe("/%2F%2Fevil.com");
  });

  it.each([
    null,
    undefined,
    "",
    "dashboard",
    "//evil.com",
    "/\\evil.com",
    "/a\\b",
    "https://evil.com",
    "javascript:alert(1)",
    " /dashboard",
    "/dashboard ",
    "/a b",
    "/\t/evil.com",
    "/\n/evil.com",
    "/\u0000",
    "/\u007f",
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
