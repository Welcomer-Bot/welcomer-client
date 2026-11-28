import {
  type APIGuild,
  CDNRoutes,
  ImageFormat,
  OAuth2Scopes,
  PermissionFlagsBits,
  RouteBases,
  type RESTGetAPICurrentUserGuildsResult,
  Routes,
} from "discord-api-types/v10";
import { DiscordAuthorizationExpired, type Membership } from "../domain";
import type { UserServers } from "../ports";

// The list of the user's guilds carries the banner, which the library's partial type omits
type UserGuild = RESTGetAPICurrentUserGuildsResult[number] & Pick<APIGuild, "banner">;

const has = (permissions: string, flag: bigint) => (BigInt(permissions) & flag) === flag;

const toMembership = (guild: UserGuild): Membership => ({
  id: guild.id,
  name: guild.name,
  iconUrl: guild.icon
    ? RouteBases.cdn + CDNRoutes.guildIcon(guild.id, guild.icon, ImageFormat.PNG)
    : null,
  bannerUrl: guild.banner
    ? RouteBases.cdn + CDNRoutes.guildBanner(guild.id, guild.banner, ImageFormat.PNG)
    : null,
  isOwner: guild.owner ?? false,
  isAdministrator: has(guild.permissions ?? "0", PermissionFlagsBits.Administrator),
  canManageServer: has(guild.permissions ?? "0", PermissionFlagsBits.ManageGuild),
});

export function discordUserServers(getAccessToken: () => Promise<string | null>): UserServers {
  return {
    async listMemberships() {
      const token = await getAccessToken();
      if (!token) throw new DiscordAuthorizationExpired();

      const response = await fetch(RouteBases.api + Routes.userGuilds(), {
        headers: { authorization: `Bearer ${token}` },
      });
      if (response.status === 401) throw new DiscordAuthorizationExpired();
      if (!response.ok) throw new Error(`Discord guilds request failed: ${response.status}`);

      return ((await response.json()) as UserGuild[]).map(toMembership);
    },
  };
}

// R-SRV-2
const BOT_PERMISSIONS =
  PermissionFlagsBits.ViewChannel |
  PermissionFlagsBits.SendMessages |
  PermissionFlagsBits.EmbedLinks |
  PermissionFlagsBits.AttachFiles;

export function inviteUrl(clientId: string, guildId: string) {
  // The page a person opens: the library only has the API route of the same name
  const url = new URL("https://discord.com/oauth2/authorize");
  url.search = new URLSearchParams({
    client_id: clientId,
    scope: `${OAuth2Scopes.Bot} ${OAuth2Scopes.ApplicationsCommands}`,
    permissions: String(BOT_PERMISSIONS),
    guild_id: guildId,
  }).toString();

  return url.href;
}
