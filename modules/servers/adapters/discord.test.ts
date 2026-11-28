import { PermissionFlagsBits } from "discord-api-types/v10";
import { afterEach, describe, expect, it, vi } from "vitest";
import { discordUserServers, inviteUrl } from "@/modules/servers/adapters/discord";
import { DiscordAuthorizationExpired } from "@/modules/servers/domain";

const guild = {
  id: "1",
  name: "Server",
  icon: "i",
  banner: null,
  owner: false,
  permissions: "0",
};
const list = () => discordUserServers(async () => "token").listMemberships();

afterEach(() => vi.unstubAllGlobals());

describe("discordUserServers", () => {
  it.each([
    [BigInt(0), false, false],
    [PermissionFlagsBits.Administrator, true, false],
    [PermissionFlagsBits.ManageGuild, false, true],
  ])("reads permissions %s", async (bits, isAdministrator, canManageServer) => {
    vi.stubGlobal("fetch", async () => Response.json([{ ...guild, permissions: String(bits) }]));

    await expect(list()).resolves.toEqual([
      {
        id: "1",
        name: "Server",
        iconUrl: "https://cdn.discordapp.com/icons/1/i.png",
        bannerUrl: null,
        isOwner: false,
        isAdministrator,
        canManageServer,
      },
    ]);
  });

  it("reports an expired authorization without a token", async () => {
    const userServers = discordUserServers(async () => null);

    await expect(userServers.listMemberships()).rejects.toThrow(DiscordAuthorizationExpired);
  });

  it("reports an expired authorization when Discord refuses the token", async () => {
    vi.stubGlobal("fetch", async () => new Response(null, { status: 401 }));

    await expect(list()).rejects.toThrow(DiscordAuthorizationExpired);
  });

  it("fails on any other Discord error", async () => {
    vi.stubGlobal("fetch", async () => new Response(null, { status: 500 }));

    await expect(list()).rejects.toThrow("500");
  });
});

describe("inviteUrl", () => {
  // R-SRV-1: the chosen server is preselected. R-SRV-2: view, send, embed links, attach files only
  it("asks for the needed permissions on the chosen server", () => {
    const url = new URL(inviteUrl("app", "42"));

    expect(url.origin + url.pathname).toBe("https://discord.com/oauth2/authorize");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      client_id: "app",
      scope: "bot applications.commands",
      permissions: "52224",
      guild_id: "42",
    });
  });
});
