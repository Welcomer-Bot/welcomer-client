import { Skeleton } from "@heroui/react";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { getServer } from "@/modules/access";

async function ServerTitle({ params }: Pick<PageProps<"/dashboard/[serverId]">, "params">) {
  const { serverId } = await params;
  const server = await getServer(serverId);

  return <h1 className="text-2xl font-bold">{server.name}</h1>;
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
