import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

const api = vi.hoisted(() => ({ getSession: vi.fn(), signInSocial: vi.fn() }));
vi.mock("@/lib/auth", () => ({ auth: { api } }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

const visit = () => GET(new NextRequest("http://localhost:3000/login?next=/dashboard"));

describe("GET /login", () => {
  beforeEach(() => vi.resetAllMocks());

  it("sends a signed-in user straight to the page asked for", async () => {
    api.getSession.mockResolvedValue({ user: { id: "u1" } });

    await expect(visit()).rejects.toMatchObject({
      digest: expect.stringContaining(";/dashboard;"),
    });
    expect(api.signInSocial).not.toHaveBeenCalled();
  });

  // Without these cookies, the return from Discord is refused
  it("sends a visitor to Discord with the sign-in cookies", async () => {
    const headers = new Headers();
    headers.append("set-cookie", "state=a");
    headers.append("set-cookie", "verifier=b");
    api.getSession.mockResolvedValue(null);
    api.signInSocial.mockResolvedValue({
      headers,
      response: { url: "https://discord.com/authorize" },
    });

    const response = await visit();

    expect(response.headers.get("location")).toBe("https://discord.com/authorize");
    expect(response.headers.getSetCookie()).toEqual(["state=a", "verifier=b"]);
  });
});
