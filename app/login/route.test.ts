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

  it("sends a visitor to Discord", async () => {
    api.getSession.mockResolvedValue(null);
    api.signInSocial.mockResolvedValue({
      headers: new Headers(),
      response: { url: "https://discord.com/authorize" },
    });

    const response = await visit();

    expect(response.headers.get("location")).toBe("https://discord.com/authorize");
  });
});
