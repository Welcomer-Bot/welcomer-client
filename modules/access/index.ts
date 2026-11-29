import "server-only";
import { redirect } from "next/navigation";
import { findBotServerIds } from "@/lib/bot-api";
import { getDiscordAccessToken } from "@/lib/session";
import { NoAccess } from "./access.model";
import { createAccess } from "./access.service";
import { fetchMemberships } from "./discord.api";

export { DiscordAuthorizationExpired, type Server } from "./access.model";

const access = createAccess({
  // getDiscordAccessToken sends a visitor to the sign-in page
  fetchMemberships: async () => fetchMemberships(await getDiscordAccessToken()),
  findBotServerIds,
});

export const { managedServers } = access;

// Server pages go through this. R-ACC-9: losing access sends the user home
export async function getServer(serverId: string) {
  try {
    return await access.requireServer(serverId);
  } catch (error) {
    if (error instanceof NoAccess) redirect("/dashboard");
    throw error;
  }
}
