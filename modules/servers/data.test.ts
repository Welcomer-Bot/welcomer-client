import { describe, expect, it, vi } from "vitest";
import { getManagedServers, getServer } from "@/lib/dal";

const api = vi.hoisted(() => ({
  getSession: vi.fn(async () => ({ user: { id: "u1", name: "A", image: null } })),
  listUserAccounts: vi.fn(async () => [{ id: "a1", providerId: "discord" }]),
  getAccessToken: vi.fn(async (): Promise<{ accessToken: string } | null> => null),
}));
vi.mock("server-only", () => ({}));
// The bot is on server 1 only
vi.mock("@/lib/bot-api", () => ({ findBotServerIds: async () => ["1"] }));
vi.mock("@/lib/auth", () => ({ auth: { api } }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

describe("getManagedServers", () => {
  // A page render cannot rewrite the cookie, so it must not extend the session
  it("never extends the session from the server", async () => {
    await getManagedServers();

    const noRefresh = expect.objectContaining({ query: { disableRefresh: true } });
    expect(api.getSession).toHaveBeenCalledWith(noRefresh);
    expect(api.listUserAccounts).toHaveBeenCalledWith(noRefresh);
    // Without headers, Better Auth resolves no session, hence refreshes none
    expect(api.getAccessToken).toHaveBeenCalledWith({ body: { accountId: "a1", userId: "u1" } });
  });
});

describe("getServer", () => {
  // R-ACC-8: a managed server without the bot has no pages
  it.each([
    ["1", "Server 1"],
    ["2", undefined],
  ])("gives access to server %s: %s", async (id, name) => {
    api.getAccessToken.mockResolvedValueOnce({ accessToken: "t" });
    const guilds = ["1", "2"].map((guild) => ({
      id: guild,
      name: `Server ${guild}`,
      icon: null,
      banner: null,
      owner: true,
      permissions: "0",
    }));
    vi.stubGlobal("fetch", async () => Response.json(guilds));

    expect((await getServer(id))?.name).toBe(name);
  });
});
