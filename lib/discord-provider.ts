import type { DiscordOptions } from "better-auth/social-providers";
import { env } from "./env";

export const discordProvider: DiscordOptions = {
  clientId: env.DISCORD_CLIENT_ID,
  clientSecret: env.DISCORD_CLIENT_SECRET,
  disableDefaultScope: true,
  scope: ["identify", "guilds"],
  mapProfileToUser: (profile) => ({
    email: `${profile.id}@discord.placeholder.invalid`,
    emailVerified: false,
  }),
};
