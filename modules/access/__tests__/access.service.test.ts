import { describe, expect, it, vi } from "vitest";
import { DiscordAuthorizationExpired, NoAccess } from "../access.model";
import { createAccess } from "../access.service";
import { membership } from "./fixtures";

// The user owns 1 and 2, not 3. The bot is on 1 and 3
function setup() {
  const fetchMemberships = vi.fn(async () => [
    membership("1", { isOwner: true }),
    membership("2", { isOwner: true }),
    membership("3"),
  ]);
  const findBotServerIds = vi.fn(async () => ["1", "3"]);
  const access = createAccess({ fetchMemberships, findBotServerIds });
  return { ...access, fetchMemberships, findBotServerIds };
}

// R-ACC-8: managed by the user and the bot present
describe("requireServer", () => {
  it("gives a managed server where the bot is", async () => {
    await expect(setup().requireServer("1")).resolves.toMatchObject({ id: "1" });
  });

  it.each(["2", "3"])("refuses server %s", async (id) => {
    await expect(setup().requireServer(id)).rejects.toThrow(NoAccess);
  });

  it("never asks the bot about a server the user does not manage", async () => {
    const { requireServer, findBotServerIds } = setup();

    await expect(requireServer("3")).rejects.toThrow(NoAccess);

    expect(findBotServerIds).not.toHaveBeenCalled();
  });

  it("refuses access when the Discord authorization has expired", async () => {
    const { requireServer, fetchMemberships } = setup();
    fetchMemberships.mockRejectedValue(new DiscordAuthorizationExpired());

    await expect(requireServer("1")).rejects.toThrow(NoAccess);
  });

  // R-ACC-9: only a real loss of access sends the user home
  it("does not turn an outage into a loss of access", async () => {
    const { requireServer, findBotServerIds } = setup();
    findBotServerIds.mockRejectedValue(new Error("outage"));

    await expect(requireServer("1")).rejects.toThrow("outage");
  });
});
