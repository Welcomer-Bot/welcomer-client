import type { Membership, Server } from "./domain";
import type { BotPresence, UserServers } from "./ports";

export const server = (id: string): Server => ({ id, name: id, iconUrl: null, bannerUrl: null });

export const membership = (id: string, over: Partial<Membership> = {}): Membership => ({
  ...server(id),
  isOwner: false,
  isAdministrator: false,
  canManageServer: false,
  ...over,
});

export const userServers = (...memberships: Membership[]): UserServers => ({
  listMemberships: async () => memberships,
});

export const botPresentOn = (...ids: string[]): BotPresence => ({
  findPresent: async (asked) => asked.filter((id) => ids.includes(id)),
});
