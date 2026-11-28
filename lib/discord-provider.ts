import type { DiscordOptions } from "better-auth/social-providers";

export const discordProvider: DiscordOptions = {
  clientId: process.env.DISCORD_CLIENT_ID as string,
  clientSecret: process.env.DISCORD_CLIENT_SECRET as string,
  disableDefaultScope: true,
  scope: ["identify", "guilds"],
  mapProfileToUser: (profile) => ({
    email: `${profile.id}@discord.placeholder.invalid`,
    emailVerified: false,
  }),
};
