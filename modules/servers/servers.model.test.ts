import { describe, expect, it } from "vitest";
import { toListedServers, toManagedServers } from "@/modules/servers/servers.model";
import { membership, server } from "@/modules/servers/servers.fixtures";

describe("toManagedServers", () => {
  // R-ACC-5
  it.each([{ isOwner: true }, { isAdministrator: true }, { canManageServer: true }])(
    "keeps a server where the user has %j",
    (rights) => {
      expect(toManagedServers([membership("a", rights)])).toEqual([server("a")]);
    },
  );

  it("drops a server the user does not manage", () => {
    expect(toManagedServers([membership("a")])).toEqual([]);
  });

  it("sorts by name", () => {
    const managed = toManagedServers([
      membership("2", { name: "beta", isOwner: true }),
      membership("1", { name: "Alpha", isOwner: true }),
    ]);

    expect(managed.map((s) => s.name)).toEqual(["Alpha", "beta"]);
  });
});

describe("toListedServers", () => {
  // R-ACC-10
  it("puts the servers with the bot first, each group in its given order", () => {
    const listed = toListedServers(["a", "b", "c", "d"].map((id) => server(id)), ["d", "b"]);

    expect(listed.map((s) => [s.id, s.hasBot])).toEqual([
      ["b", true],
      ["d", true],
      ["a", false],
      ["c", false],
    ]);
  });
});
