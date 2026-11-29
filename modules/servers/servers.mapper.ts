import type { ListedServer, Server } from "./servers.model";

export type ServerCardData = Server & ({ hasBot: true } | { hasBot: false; inviteUrl: string });

export const toCard = (
  { hasBot, ...server }: ListedServer,
  inviteUrlFor: (serverId: string) => string,
): ServerCardData =>
  hasBot ? { ...server, hasBot } : { ...server, hasBot, inviteUrl: inviteUrlFor(server.id) };
