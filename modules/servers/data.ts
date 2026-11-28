import "server-only";
import { getCurrentUser, getDiscordAccessToken } from "@/lib/session";
import { botApiPresence } from "./adapters/bot-api";
import { discordUserServers, inviteUrl } from "./adapters/discord";
import { BotUnavailable, DiscordAuthorizationExpired, type Server } from "./domain";
import { listServers, openServer } from "./use-cases";

export type ServerCardData = Server & ({ hasBot: true } | { hasBot: false; inviteUrl: string });

const ports = {
  userServers: discordUserServers(getDiscordAccessToken),
  botPresence: botApiPresence,
};

function toFailure(error: unknown) {
  if (error instanceof DiscordAuthorizationExpired) return { status: "discord-expired" } as const;
  if (error instanceof BotUnavailable) {
    console.error(error);
    return { status: "bot-unavailable" } as const;
  }
  throw error;
}

const toCard = ({ hasBot, ...server }: Server & { hasBot: boolean }): ServerCardData =>
  hasBot
    ? { ...server, hasBot }
    : { ...server, hasBot, inviteUrl: inviteUrl(process.env.DISCORD_CLIENT_ID as string, server.id) };

export async function getServerList() {
  await getCurrentUser();
  try {
    return { status: "ok", servers: (await listServers(ports)).map(toCard) } as const;
  } catch (error) {
    return toFailure(error);
  }
}

// Server pages go through this
export async function getServer(serverId: string) {
  await getCurrentUser();
  try {
    return await openServer(ports, serverId);
  } catch (error) {
    toFailure(error);
    return undefined;
  }
}
