import "server-only";
import { lookupServers } from "@welcomer-bot/api-client";
import { createClient } from "@welcomer-bot/api-client/client";
import { BotUnavailable } from "../domain";
import type { BotPresence } from "../ports";

const client = () =>
  createClient({ baseUrl: process.env.BOT_API_URL, auth: process.env.BOT_API_AUTHORIZATION });

export const botApiPresence: BotPresence = {
  async findPresent(ids) {
    try {
      const { data } = await lookupServers({ client: client(), body: { ids }, throwOnError: true });
      return data.ids;
    } catch (cause) {
      throw new BotUnavailable("Bot API request failed", { cause });
    }
  },
};
