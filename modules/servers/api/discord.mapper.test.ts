import { PermissionFlagsBits } from "discord-api-types/v10";
import { describe, expect, it } from "vitest";
import { toMembership } from "@/modules/servers/api/discord.mapper";

const guild = { id: "1", name: "Server", icon: "i", banner: null, owner: false, permissions: "0" };

describe("toMembership", () => {
  it.each([
    [BigInt(0), false, false],
    [PermissionFlagsBits.Administrator, true, false],
    [PermissionFlagsBits.ManageGuild, false, true],
  ])("reads permissions %s", (bits, isAdministrator, canManageServer) => {
    const membership = toMembership({ ...guild, permissions: String(bits) } as never);

    expect(membership).toEqual({
      id: "1",
      name: "Server",
      iconUrl: "https://cdn.discordapp.com/icons/1/i.png",
      bannerUrl: null,
      isOwner: false,
      isAdministrator,
      canManageServer,
    });
  });
});
