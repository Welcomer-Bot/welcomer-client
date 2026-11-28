import { Skeleton } from "@heroui/react";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { getServer } from "@/modules/servers/data";
import { BotUnavailableNotice } from "@/modules/servers/ui/bot-unavailable";

async function ServerTitle({ params }: Pick<PageProps<"/dashboard/[serverId]">, "params">) {
  const { serverId } = await params;
  const access = await getServer(serverId);
  if (!access) redirect("/dashboard");
  if (access.status === "bot-unavailable") return <BotUnavailableNotice />;

  return <h1 className="text-2xl font-bold">{access.server.name}</h1>;
}

export default function ServerPage({ params }: PageProps<"/dashboard/[serverId]">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl px-4 py-10">
        <Suspense fallback={<Skeleton className="h-8 w-48 rounded-lg" />}>
          <ServerTitle params={params} />
        </Suspense>
      </main>
    </>
  );
}
