import { describe, expect, it } from "vitest";
import { type DiscordGuild, toListedServers, toManagedServers } from "@/lib/discord/guilds";

const guild = (over: Partial<DiscordGuild>): DiscordGuild => ({
  id: "1",
  name: "Server",
  icon: null,
  banner: null,
  owner: false,
  permissions: "0",
  ...over,
});

describe("toManagedServers", () => {
  it.each([
    { owner: true },
    { permissions: "32" },
    { permissions: "8" },
  ])("keeps a server where the user has %j", (rights) => {
    expect(toManagedServers([guild(rights)])).toHaveLength(1);
  });

  it("drops a server the user does not manage", () => {
    const permissions = (BigInt("1152921504606846975") - BigInt(8 + 32)).toString();

    expect(toManagedServers([guild({ permissions })])).toEqual([]);
  });

  it("sorts by name and builds the image links", () => {
    const servers = toManagedServers([
      guild({ id: "2", name: "beta", owner: true }),
      guild({ id: "1", name: "Alpha", owner: true, icon: "i", banner: "b" }),
    ]);

    expect(servers).toEqual([
      {
        id: "1",
        name: "Alpha",
        iconUrl: "https://cdn.discordapp.com/icons/1/i.png",
        bannerUrl: "https://cdn.discordapp.com/banners/1/b.png",
      },
      { id: "2", name: "beta", iconUrl: null, bannerUrl: null },
    ]);
  });
});

describe("toListedServers", () => {
  // R-ACC-10
  it("puts the servers with the bot first, each group in its given order", () => {
    const servers = ["a", "b", "c", "d"].map((id) => ({ id, name: id, iconUrl: null, bannerUrl: null }));

    const listed = toListedServers(servers, ["d", "b"]);

    expect(listed.map((s) => [s.id, s.hasBot])).toEqual([
      ["b", true],
      ["d", true],
      ["a", false],
      ["c", false],
    ]);
  });
});
