import { Button, Skeleton } from "@heroui/react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { signInAgain } from "@/lib/actions";
import { getServerList } from "@/modules/servers/servers.service";
import { BotUnavailableNotice } from "@/modules/servers/components/bot-unavailable";
import { ServerCard } from "@/modules/servers/components/server-card";

export const metadata: Metadata = { title: "My servers" };

async function ServerList() {
  const list = await getServerList();

  switch (list.status) {
    case "discord-expired":
      return (
        <form action={signInAgain} className="flex flex-col items-center gap-3 text-center">
          <p>Your Discord authorization has expired.</p>
          <Button type="submit">Sign in again</Button>
        </form>
      );
    case "bot-unavailable":
      return <BotUnavailableNotice />;
    case "ok":
      if (list.servers.length === 0) {
        return <p className="text-center">You do not manage any server yet.</p>;
      }
      return (
        <ul className="flex flex-wrap justify-center gap-8">
          {list.servers.map((server) => (
            <li key={server.id}>
              <ServerCard server={server} />
            </li>
          ))}
        </ul>
      );
    default:
      // A status without a case does not compile
      return list satisfies never;
  }
}

const fallback = (
  <div aria-label="Loading servers" role="status" className="flex flex-wrap justify-center gap-8">
    {[0, 1, 2].map((i) => (
      <Skeleton key={i} className="h-[190px] w-[350px] max-w-full rounded-3xl" />
    ))}
  </div>
);

export default function DashboardPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl px-4 py-10">
        <h1 className="sr-only">My servers</h1>
        <Suspense fallback={fallback}>
          <ServerList />
        </Suspense>
      </main>
    </>
  );
}
