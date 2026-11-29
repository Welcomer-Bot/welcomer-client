import { beforeEach, describe, expect, it, vi } from "vitest";
import { membership } from "@/modules/servers/servers.fixtures";
import { BotUnavailable, DiscordAuthorizationExpired } from "@/modules/servers/servers.model";
import { getServer, getServerList } from "@/modules/servers/servers.service";

const fetchMemberships = vi.hoisted(() => vi.fn());
const findBotServerIds = vi.hoisted(() => vi.fn());
vi.mock("server-only", () => ({}));
vi.mock("@/lib/session", () => ({
  getCurrentUser: async () => ({ id: "u1" }),
  getDiscordAccessToken: async () => "token",
}));
vi.mock("@/modules/servers/api/discord.api", () => ({
  fetchMemberships,
  inviteUrl: (_clientId: string, serverId: string) => `invite:${serverId}`,
}));
vi.mock("@/modules/servers/api/bot.api", () => ({ findBotServerIds }));

// The user owns 1 and 2, not 3. The bot is on 1 and 3
beforeEach(() => {
  fetchMemberships
    .mockReset()
    .mockResolvedValue([
      membership("1", { isOwner: true }),
      membership("2", { isOwner: true }),
      membership("3"),
    ]);
  findBotServerIds.mockReset().mockResolvedValue(["1", "3"]);
});

describe("getServerList", () => {
  it("gives an invitation link to the servers without the bot only", async () => {
    const list = await getServerList();

    expect(list).toMatchObject({
      status: "ok",
      servers: [
        { id: "1", hasBot: true },
        { id: "2", hasBot: false, inviteUrl: "invite:2" },
      ],
    });
  });

  it("says when the Discord authorization has expired", async () => {
    fetchMemberships.mockRejectedValue(new DiscordAuthorizationExpired());

    await expect(getServerList()).resolves.toEqual({ status: "discord-expired" });
  });

  it("says when the bot is unavailable", async () => {
    findBotServerIds.mockRejectedValue(new BotUnavailable());

    await expect(getServerList()).resolves.toEqual({ status: "bot-unavailable" });
  });

  it("lets an unexpected error through", async () => {
    fetchMemberships.mockRejectedValue(new Error("boom"));

    await expect(getServerList()).rejects.toThrow("boom");
  });
});

describe("getServer", () => {
  // R-ACC-8: managed by the user and the bot present
  it.each([
    ["1", { status: "ok", server: expect.objectContaining({ id: "1" }) }],
    ["2", { status: "no-access" }],
    ["3", { status: "no-access" }],
  ])("opens server %s: %o", async (id, expected) => {
    await expect(getServer(id)).resolves.toEqual(expected);
  });

  it("never asks the bot about a server the user does not manage", async () => {
    await getServer("3");

    expect(findBotServerIds).not.toHaveBeenCalled();
  });

  it("gives no access when the Discord authorization has expired", async () => {
    fetchMemberships.mockRejectedValue(new DiscordAuthorizationExpired());

    await expect(getServer("1")).resolves.toEqual({ status: "no-access" });
  });

  // R-ACC-9: only a real loss of access sends the user home
  it("keeps the user on the page when the bot is unavailable", async () => {
    findBotServerIds.mockRejectedValue(new BotUnavailable());

    await expect(getServer("1")).resolves.toEqual({ status: "bot-unavailable" });
  });
});
