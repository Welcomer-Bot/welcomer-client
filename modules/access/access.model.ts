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

export class DiscordAuthorizationExpired extends Error {}
export class NoAccess extends Error {}

// R-ACC-5
export function toManagedServers(memberships: Membership[]): Server[] {
  return memberships
    .filter((m) => m.isOwner || m.isAdministrator || m.canManageServer)
    .map(({ id, name, iconUrl, bannerUrl }) => ({ id, name, iconUrl, bannerUrl }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
