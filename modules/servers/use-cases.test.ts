import { describe, expect, it, vi } from "vitest";
import { botPresentOn, membership, server, userServers } from "@/modules/servers/fixtures";
import { listServers, openServer } from "@/modules/servers/use-cases";

const owned = (id: string) => membership(id, { isOwner: true });
const ports = {
  userServers: userServers(owned("a"), owned("b"), membership("c")),
  botPresence: botPresentOn("b", "c"),
};

describe("listServers", () => {
  it("lists the managed servers only, those with the bot first", async () => {
    await expect(listServers(ports)).resolves.toEqual([
      { ...server("b"), hasBot: true },
      { ...server("a"), hasBot: false },
    ]);
  });
});

describe("openServer", () => {
  // R-ACC-8: managed by the user and the bot present
  it.each([
    ["b", server("b")],
    ["a", undefined],
    ["c", undefined],
  ])("opens server %s: %o", async (id, expected) => {
    await expect(openServer(ports, id)).resolves.toEqual(expected);
  });

  it("never asks the bot about a server the user does not manage", async () => {
    const findPresent = vi.fn(async () => []);

    await openServer({ ...ports, botPresence: { findPresent } }, "c");

    expect(findPresent).not.toHaveBeenCalled();
  });
});
