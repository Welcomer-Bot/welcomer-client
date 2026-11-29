import { describe, expect, it } from "vitest";
import { toManagedServers } from "../access.model";
import { membership, server } from "./fixtures";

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
