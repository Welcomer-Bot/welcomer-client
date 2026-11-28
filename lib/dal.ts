import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "./auth";
import { findBotServerIds } from "./bot-api";
import { type DiscordGuild, toListedServers, toManagedServers } from "./discord/guilds";

// A page render cannot rewrite the cookie: only the browser extends the session (SessionRefresh)
const noRefresh = { disableRefresh: true };

const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers(), query: noRefresh }),
);

export async function getCurrentUser() {
  const session = await getSession();
  if (!session) redirect("/login?next=/dashboard");

  const { id, name, image } = session.user;
  return { id, name, image };
}

export async function getManagedServers() {
  const user = await getCurrentUser();

  const accounts = await auth.api.listUserAccounts({ headers: await headers(), query: noRefresh });
  const account = accounts.find((a) => a.providerId === "discord");
  if (!account) return null;

  const token = await auth.api
    // No headers on purpose: with them, this call would extend the session
    .getAccessToken({ body: { accountId: account.id, userId: user.id } })
    .catch((error) => {
      console.error("Discord token renewal failed", error);
      return null;
    });
  if (!token) return null;

  const response = await fetch("https://discord.com/api/v10/users/@me/guilds", {
    headers: { authorization: `Bearer ${token.accessToken}` },
  });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`Discord guilds request failed: ${response.status}`);

  const servers = toManagedServers((await response.json()) as DiscordGuild[]);
  return toListedServers(servers, await findBotServerIds(servers.map((s) => s.id)));
}

// Server pages go through this: managed by the user and the bot present (R-ACC-8)
export async function getServer(serverId: string) {
  const server = (await getManagedServers())?.find((s) => s.id === serverId);
  return server?.hasBot ? server : undefined;
}
