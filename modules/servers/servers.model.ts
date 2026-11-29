export type Server = {
  id: string;
  name: string;
  iconUrl: string | null;
  bannerUrl: string | null;
};

export type Membership = Server & {
  isOwner: boolean;
  isAdministrator: boolean;
  canManageServer: boolean;
};

export type ListedServer = Server & { hasBot: boolean };

export class DiscordAuthorizationExpired extends Error {}
export class BotUnavailable extends Error {}

// R-ACC-5
export function toManagedServers(memberships: Membership[]): Server[] {
  return memberships
    .filter((m) => m.isOwner || m.isAdministrator || m.canManageServer)
    .map(({ id, name, iconUrl, bannerUrl }) => ({ id, name, iconUrl, bannerUrl }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

// R-ACC-10. The sort is stable: each group keeps its alphabetical order
export function toListedServers(servers: Server[], botServerIds: string[]): ListedServer[] {
  const withBot = new Set(botServerIds);
  return servers
    .map((server) => ({ ...server, hasBot: withBot.has(server.id) }))
    .sort((a, b) => Number(b.hasBot) - Number(a.hasBot));
}
