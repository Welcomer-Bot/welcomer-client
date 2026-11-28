import { describe, expect, it, vi } from "vitest";
import { botApiPresence } from "@/modules/servers/adapters/bot-api";
import { BotUnavailable } from "@/modules/servers/domain";

const lookupServers = vi.hoisted(() => vi.fn());
vi.mock("server-only", () => ({}));
vi.mock("@welcomer-bot/api-client", () => ({ lookupServers }));
vi.mock("@welcomer-bot/api-client/client", () => ({ createClient: () => ({}) }));

describe("botApiPresence", () => {
  it("returns the servers the bot is on", async () => {
    lookupServers.mockResolvedValue({ data: { ids: ["1"] } });

    await expect(botApiPresence.findPresent(["1", "2"])).resolves.toEqual(["1"]);
  });

  it("reports the bot as unavailable when the call fails", async () => {
    const cause = new TypeError("fetch failed");
    lookupServers.mockRejectedValue(cause);

    const error = await botApiPresence.findPresent(["1"]).catch((e) => e);

    expect(error).toBeInstanceOf(BotUnavailable);
    expect(error.cause).toBe(cause);
  });
});
