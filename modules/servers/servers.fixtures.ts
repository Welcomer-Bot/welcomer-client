import type { Membership, Server } from "./servers.model";

export const server = (id: string): Server => ({ id, name: id, iconUrl: null, bannerUrl: null });

export const membership = (id: string, over: Partial<Membership> = {}): Membership => ({
  ...server(id),
  isOwner: false,
  isAdministrator: false,
  canManageServer: false,
  ...over,
});
