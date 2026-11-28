import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "./auth";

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

export async function getDiscordAccessToken() {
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
  return token?.accessToken ?? null;
}
