export type DiscordGuild = {
  id: string;
  name: string;
  icon: string | null;
  banner: string | null;
  owner: boolean;
  permissions: string;
};

export type Server = {
  id: string;
  name: string;
  iconUrl: string | null;
  bannerUrl: string | null;
};

export type ListedServer = Server & { hasBot: boolean };

const ADMINISTRATOR = BigInt(1 << 3);
const MANAGE_GUILD = BigInt(1 << 5);

const imageUrl = (kind: "icons" | "banners", id: string, hash: string | null) =>
  hash ? `https://cdn.discordapp.com/${kind}/${id}/${hash}.png` : null;

export function toManagedServers(guilds: DiscordGuild[]): Server[] {
  return guilds
    .filter((g) => g.owner || (BigInt(g.permissions) & (ADMINISTRATOR | MANAGE_GUILD)) !== BigInt(0))
    .map((g) => ({
      id: g.id,
      name: g.name,
      iconUrl: imageUrl("icons", g.id, g.icon),
      bannerUrl: imageUrl("banners", g.id, g.banner),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

// The sort is stable: each group keeps its alphabetical order
export function toListedServers(servers: Server[], botServerIds: string[]): ListedServer[] {
  const withBot = new Set(botServerIds);
  return servers
    .map((server) => ({ ...server, hasBot: withBot.has(server.id) }))
    .sort((a, b) => Number(b.hasBot) - Number(a.hasBot));
}
