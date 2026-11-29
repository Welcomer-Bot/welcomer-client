import { beforeEach, describe, expect, it, vi } from "vitest";
import { BotUnavailable } from "@/modules/servers/servers.model";
import { getServer, getServerList } from "@/modules/servers/servers.service";

const api = vi.hoisted(() => ({
  getSession: vi.fn(async () => ({ user: { id: "u1", name: "A", image: null } })),
  listUserAccounts: vi.fn(async () => [{ id: "a1", providerId: "discord" }]),
  getAccessToken: vi.fn(async (): Promise<{ accessToken: string } | null> => null),
}));
const findBotServerIds = vi.hoisted(() => vi.fn());
vi.mock("server-only", () => ({}));
vi.mock("@/modules/servers/api/bot.api", () => ({ findBotServerIds }));
vi.mock("@/lib/auth", () => ({ auth: { api } }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

const signedInOnDiscord = () => {
  api.getAccessToken.mockResolvedValueOnce({ accessToken: "t" });
  const guilds = ["1", "2", "3"].map((id) => ({
    id,
    name: `Server ${id}`,
    icon: null,
    banner: null,
    owner: id !== "3",
    permissions: "0",
  }));
  vi.stubGlobal("fetch", async () => Response.json(guilds));
};

beforeEach(() => {
  vi.stubEnv("DISCORD_CLIENT_ID", "app");
  findBotServerIds.mockReset().mockResolvedValue(["1", "3"]);
});

describe("getServerList", () => {
  // A page render cannot rewrite the cookie, so it must not extend the session
  it("never extends the session from the server", async () => {
    await getServerList();

    const noRefresh = expect.objectContaining({ query: { disableRefresh: true } });
    expect(api.getSession).toHaveBeenCalledWith(noRefresh);
    expect(api.listUserAccounts).toHaveBeenCalledWith(noRefresh);
    // Without headers, Better Auth resolves no session, hence refreshes none
    expect(api.getAccessToken).toHaveBeenCalledWith({ body: { accountId: "a1", userId: "u1" } });
  });

  it("gives an invitation link to the servers without the bot only", async () => {
    signedInOnDiscord();

    const list = await getServerList();

    expect(list).toMatchObject({
      status: "ok",
      servers: [
        { id: "1", hasBot: true },
        { id: "2", hasBot: false, inviteUrl: expect.stringContaining("guild_id=2") },
      ],
    });
  });

  it("says when the Discord authorization has expired", async () => {
    await expect(getServerList()).resolves.toEqual({ status: "discord-expired" });
  });

  it("says when the bot is unavailable", async () => {
    signedInOnDiscord();
    findBotServerIds.mockRejectedValue(new BotUnavailable());

    await expect(getServerList()).resolves.toEqual({ status: "bot-unavailable" });
  });
});

describe("getServer", () => {
  // R-ACC-8: managed by the user and the bot present. Server 3 has the bot but is not managed
  it.each([
    ["1", { status: "ok", server: expect.objectContaining({ id: "1" }) }],
    ["2", { status: "no-access" }],
    ["3", { status: "no-access" }],
  ])("opens server %s: %o", async (id, expected) => {
    signedInOnDiscord();

    await expect(getServer(id)).resolves.toEqual(expected);
  });

  it("never asks the bot about a server the user does not manage", async () => {
    signedInOnDiscord();

    await getServer("3");

    expect(findBotServerIds).not.toHaveBeenCalled();
  });

  it("gives no access when the Discord authorization has expired", async () => {
    await expect(getServer("1")).resolves.toEqual({ status: "no-access" });
  });

  // R-ACC-9: only a real loss of access sends the user home
  it("keeps the user on the page when the bot is unavailable", async () => {
    signedInOnDiscord();
    findBotServerIds.mockRejectedValue(new BotUnavailable());

    await expect(getServer("1")).resolves.toEqual({ status: "bot-unavailable" });
  });
});
