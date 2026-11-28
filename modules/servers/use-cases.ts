import { toListedServers, toManagedServers } from "./domain";
import type { BotPresence, UserServers } from "./ports";

type Ports = { userServers: UserServers; botPresence: BotPresence };

export async function listServers({ userServers, botPresence }: Ports) {
  const servers = toManagedServers(await userServers.listMemberships());
  return toListedServers(servers, await botPresence.findPresent(servers.map((s) => s.id)));
}

// R-ACC-8
export async function openServer({ userServers, botPresence }: Ports, serverId: string) {
  const server = toManagedServers(await userServers.listMemberships()).find((s) => s.id === serverId);
  if (!server) return undefined;

  const present = await botPresence.findPresent([serverId]);
  return present.includes(serverId) ? server : undefined;
}
