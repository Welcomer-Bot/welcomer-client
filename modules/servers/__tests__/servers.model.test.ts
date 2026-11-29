import { describe, expect, it } from "vitest";
import { toServerCards } from "../servers.model";

const server = (id: string) => ({ id, name: id, iconUrl: null, bannerUrl: null });

describe("toServerCards", () => {
  // R-ACC-10
  it("puts the servers with the bot first and offers to invite it to the others", () => {
    const cards = toServerCards(["a", "b", "c", "d"].map(server), ["d", "b"], (id) => `invite:${id}`);

    expect(cards).toMatchObject([
      { id: "b", hasBot: true },
      { id: "d", hasBot: true },
      { id: "a", hasBot: false, inviteUrl: "invite:a" },
      { id: "c", hasBot: false, inviteUrl: "invite:c" },
    ]);
  });
});
