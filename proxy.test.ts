import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "@/proxy";

const request = (path: string, cookie = "") =>
  new NextRequest(`http://localhost:3000${path}`, { headers: { cookie } });

describe("proxy", () => {
  it("sends a visitor without session cookie to /login and keeps the page", () => {
    const response = proxy(request("/dashboard?tab=1"));

    expect(response.headers.get("location")).toBe(
      "http://localhost:3000/login?next=%2Fdashboard%3Ftab%3D1",
    );
  });

  it("lets a request with a session cookie through", () => {
    const response = proxy(request("/dashboard", "better-auth.session_token=abc"));

    expect(response.headers.get("location")).toBeNull();
  });
});
