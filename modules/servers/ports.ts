import type { Membership } from "./domain";

export type UserServers = {
  /** @throws DiscordAuthorizationExpired */
  listMemberships(): Promise<Membership[]>;
};

export type BotPresence = {
  /** @throws BotUnavailable */
  findPresent(serverIds: string[]): Promise<string[]>;
};
