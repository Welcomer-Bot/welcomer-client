import { PermissionFlagsBits } from "discord-api-types/v10";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DiscordAuthorizationExpired } from "../access.model";
import { fetchMemberships } from "../discord.api";

afterEach(() => vi.unstubAllGlobals());

const answer = (response: Response) => vi.stubGlobal("fetch", async () => response);
const guild = { id: "1", name: "Server", icon: "i", banner: null, owner: false };

describe("fetchMemberships", () => {
  it("reports an expired authorization when Discord refuses the token", async () => {
    answer(new Response(null, { status: 401 }));

    await expect(fetchMemberships("token")).rejects.toThrow(DiscordAuthorizationExpired);
  });

  it.each([
    [BigInt(0), false, false],
    [PermissionFlagsBits.Administrator, true, false],
    [PermissionFlagsBits.ManageGuild, false, true],
  ])("reads permissions %s", async (bits, isAdministrator, canManageServer) => {
    answer(Response.json([{ ...guild, permissions: String(bits) }]));

    await expect(fetchMemberships("token")).resolves.toEqual([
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
});
