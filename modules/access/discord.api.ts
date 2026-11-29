import {
  type APIGuild,
  CDNRoutes,
  ImageFormat,
  PermissionFlagsBits,
  type RESTGetAPICurrentUserGuildsResult,
  RouteBases,
  Routes,
} from "discord-api-types/v10";
import { DiscordAuthorizationExpired, type Membership } from "./access.model";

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

export async function fetchMemberships(accessToken: string | null) {
  if (!accessToken) throw new DiscordAuthorizationExpired();

  const response = await fetch(RouteBases.api + Routes.userGuilds(), {
    headers: { authorization: `Bearer ${accessToken}` },
  });
  if (response.status === 401) throw new DiscordAuthorizationExpired();
  if (!response.ok) throw new Error(`Discord guilds request failed: ${response.status}`);

  return ((await response.json()) as UserGuild[]).map(toMembership);
}
