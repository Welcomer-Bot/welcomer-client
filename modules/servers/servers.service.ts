import type { Server } from "@/modules/access";
import { toServerCards } from "./servers.model";

type Dependencies = {
  managedServers: () => Promise<Server[]>;
  findBotServerIds: (ids: string[]) => Promise<string[]>;
  inviteUrlFor: (serverId: string) => string;
};

export function createServerList({ managedServers, findBotServerIds, inviteUrlFor }: Dependencies) {
  return async () => {
    const servers = await managedServers();
    const botServerIds = await findBotServerIds(servers.map((s) => s.id));
    return toServerCards(servers, botServerIds, inviteUrlFor);
  };
}
