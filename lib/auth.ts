import { prismaAdapter } from "better-auth/adapters/prisma";
import { betterAuth } from "better-auth/minimal";
import { nextCookies } from "better-auth/next-js";
import { discordProvider } from "./discord-provider";
import { prisma } from "./prisma";
import { deleteUserWithoutSession } from "./users";

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  socialProviders: { discord: discordProvider },
  databaseHooks: {
    session: {
      delete: { after: (session) => deleteUserWithoutSession(session.userId) },
    },
  },
  // nextCookies must stay the last plugin
  plugins: [nextCookies()],
});
