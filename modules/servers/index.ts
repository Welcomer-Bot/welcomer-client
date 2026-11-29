import "server-only";
import { findBotServerIds } from "@/lib/bot-api";
import { DiscordAuthorizationExpired, managedServers } from "@/modules/access";
import { inviteUrl } from "./discord.api";
import { createServerList } from "./servers.service";
import { env } from "@/lib/env";

const listServers = createServerList({
  managedServers,
  findBotServerIds,
  inviteUrlFor: (serverId) => inviteUrl(env.DISCORD_CLIENT_ID, serverId),
});

// null: the Discord authorization has expired, the user has to sign in again
export async function getServerList() {
  try {
    return await listServers();
  } catch (error) {
    if (error instanceof DiscordAuthorizationExpired) return null;
    throw error;
  }
}
