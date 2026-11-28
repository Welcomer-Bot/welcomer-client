import { prismaAdapter } from "better-auth/adapters/prisma";
import { betterAuth } from "better-auth/minimal";
import { nextCookies } from "better-auth/next-js";
import { discordProvider } from "./discord-provider";
import { prisma } from "./prisma";

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  socialProviders: { discord: discordProvider },
  // nextCookies must stay the last plugin
  plugins: [nextCookies()],
});
