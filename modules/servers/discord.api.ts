import { OAuth2Scopes, PermissionFlagsBits } from "discord-api-types/v10";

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
