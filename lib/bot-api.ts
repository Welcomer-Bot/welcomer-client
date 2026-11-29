import "server-only";
import { lookupServers } from "@welcomer-bot/api-client";
import { createClient } from "@welcomer-bot/api-client/client";
import { env } from "./env";

const client = () =>
  createClient({ baseUrl: env.BOT_API_URL, auth: env.BOT_API_AUTHORIZATION });

export async function findBotServerIds(ids: string[]) {
  try {
    const { data } = await lookupServers({ client: client(), body: { ids }, throwOnError: true });
    return data.ids;
  } catch (cause) {
    // The client can throw a plain response body: wrap it so the log has a stack
    throw new Error("Bot API request failed", { cause });
  }
}
