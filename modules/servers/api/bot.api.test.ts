import { describe, expect, it, vi } from "vitest";
import { findBotServerIds } from "@/modules/servers/api/bot.api";
import { BotUnavailable } from "@/modules/servers/servers.model";

const lookupServers = vi.hoisted(() => vi.fn());
vi.mock("server-only", () => ({}));
vi.mock("@welcomer-bot/api-client", () => ({ lookupServers }));
vi.mock("@welcomer-bot/api-client/client", () => ({ createClient: () => ({}) }));

describe("findBotServerIds", () => {
  it("returns the servers the bot is on", async () => {
    lookupServers.mockResolvedValue({ data: { ids: ["1"] } });

    await expect(findBotServerIds(["1", "2"])).resolves.toEqual(["1"]);
  });

  it("reports the bot as unavailable when the call fails", async () => {
    const cause = new TypeError("fetch failed");
    lookupServers.mockRejectedValue(cause);

    const error = await findBotServerIds(["1"]).catch((e) => e);

    expect(error).toBeInstanceOf(BotUnavailable);
    expect(error.cause).toBe(cause);
  });
});
