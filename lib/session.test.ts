import { describe, expect, it, vi } from "vitest";
import { getDiscordAccessToken } from "@/lib/session";

const api = vi.hoisted(() => ({
  getSession: vi.fn(async () => ({ user: { id: "u1", name: "A", image: null } })),
  listUserAccounts: vi.fn(async () => [{ id: "a1", providerId: "discord" }]),
  getAccessToken: vi.fn(async () => ({ accessToken: "t" })),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth", () => ({ auth: { api } }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

describe("getDiscordAccessToken", () => {
  // A page render cannot rewrite the cookie, so it must not extend the session
  it("never extends the session from the server", async () => {
    await getDiscordAccessToken();

    const noRefresh = expect.objectContaining({ query: { disableRefresh: true } });
    expect(api.getSession).toHaveBeenCalledWith(noRefresh);
    expect(api.listUserAccounts).toHaveBeenCalledWith(noRefresh);
    // Without headers, Better Auth resolves no session, hence refreshes none
    expect(api.getAccessToken).toHaveBeenCalledWith({ body: { accountId: "a1", userId: "u1" } });
  });
});
