import "server-only";
import { getCurrentUser, getDiscordAccessToken } from "@/lib/session";
import { findBotServerIds } from "./api/bot.api";
import { fetchMemberships, inviteUrl } from "./api/discord.api";
import { toCard } from "./servers.mapper";
import {
  BotUnavailable,
  DiscordAuthorizationExpired,
  toListedServers,
  toManagedServers,
} from "./servers.model";

const NO_ACCESS = { status: "no-access" } as const;

const managedServers = async () =>
  toManagedServers(await fetchMemberships(await getDiscordAccessToken()));

const inviteUrlFor = (serverId: string) =>
  inviteUrl(process.env.DISCORD_CLIENT_ID as string, serverId);

function toFailure(error: unknown) {
  if (error instanceof DiscordAuthorizationExpired) return { status: "discord-expired" } as const;
  if (error instanceof BotUnavailable) {
    console.error(error);
    return { status: "bot-unavailable" } as const;
  }
  throw error;
}

export async function getServerList() {
  await getCurrentUser();
  try {
    const servers = await managedServers();
    const listed = toListedServers(servers, await findBotServerIds(servers.map((s) => s.id)));
    return { status: "ok", servers: listed.map((s) => toCard(s, inviteUrlFor)) } as const;
  } catch (error) {
    return toFailure(error);
  }
}

// Server pages go through this. R-ACC-8: managed by the user and the bot present
export async function getServer(serverId: string) {
  await getCurrentUser();
  try {
    const server = (await managedServers()).find((s) => s.id === serverId);
    if (!server || !(await findBotServerIds([serverId])).includes(serverId)) return NO_ACCESS;
    return { status: "ok", server } as const;
  } catch (error) {
    const failure = toFailure(error);
    return failure.status === "bot-unavailable" ? failure : NO_ACCESS;
  }
}
