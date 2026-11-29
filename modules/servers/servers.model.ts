import type { Server } from "@/modules/access";

export type ServerCardData = Server & ({ hasBot: true } | { hasBot: false; inviteUrl: string });

// R-ACC-10. The sort is stable: each group keeps its alphabetical order
export function toServerCards(
  servers: Server[],
  botServerIds: string[],
  inviteUrlFor: (serverId: string) => string,
): ServerCardData[] {
  const withBot = new Set(botServerIds);
  return servers
    .map((server): ServerCardData =>
      withBot.has(server.id)
        ? { ...server, hasBot: true }
        : { ...server, hasBot: false, inviteUrl: inviteUrlFor(server.id) },
    )
    .sort((a, b) => Number(b.hasBot) - Number(a.hasBot));
}
