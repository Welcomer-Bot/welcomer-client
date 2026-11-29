import {
  OAuth2Scopes,
  PermissionFlagsBits,
  RouteBases,
  Routes,
} from "discord-api-types/v10";
import { DiscordAuthorizationExpired } from "../servers.model";
import { toMembership, type UserGuild } from "./discord.mapper";

export async function fetchMemberships(accessToken: string | null) {
  if (!accessToken) throw new DiscordAuthorizationExpired();

  const response = await fetch(RouteBases.api + Routes.userGuilds(), {
    headers: { authorization: `Bearer ${accessToken}` },
  });
  if (response.status === 401) throw new DiscordAuthorizationExpired();
  if (!response.ok) throw new Error(`Discord guilds request failed: ${response.status}`);

  return ((await response.json()) as UserGuild[]).map(toMembership);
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
