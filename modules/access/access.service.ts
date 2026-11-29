import {
  DiscordAuthorizationExpired,
  type Membership,
  NoAccess,
  toManagedServers,
} from "./access.model";

type Dependencies = {
  fetchMemberships: () => Promise<Membership[]>;
  findBotServerIds: (ids: string[]) => Promise<string[]>;
};

export function createAccess({ fetchMemberships, findBotServerIds }: Dependencies) {
  const managedServers = async () => toManagedServers(await fetchMemberships());

  // R-ACC-8: managed by the user and the bot present
  async function requireServer(serverId: string) {
    const servers = await managedServers().catch((error) => {
      if (error instanceof DiscordAuthorizationExpired) throw new NoAccess(undefined, { cause: error });
      throw error;
    });
    const server = servers.find((s) => s.id === serverId);
    if (!server || !(await findBotServerIds([serverId])).includes(serverId)) throw new NoAccess();
    return server;
  }

  return { managedServers, requireServer };
}
