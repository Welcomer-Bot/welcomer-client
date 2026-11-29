import {
  type APIGuild,
  CDNRoutes,
  ImageFormat,
  PermissionFlagsBits,
  RouteBases,
  type RESTGetAPICurrentUserGuildsResult,
} from "discord-api-types/v10";
import type { Membership } from "../servers.model";

// The list of the user's guilds carries the banner, which the library's partial type omits
export type UserGuild = RESTGetAPICurrentUserGuildsResult[number] & Pick<APIGuild, "banner">;

const has = (permissions: string, flag: bigint) => (BigInt(permissions) & flag) === flag;

export const toMembership = (guild: UserGuild): Membership => ({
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
