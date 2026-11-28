import { Skeleton } from "@heroui/react";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { getManagedServers } from "@/lib/dal";

async function ServerTitle({ params }: Pick<PageProps<"/dashboard/[serverId]">, "params">) {
  const { serverId } = await params;
  const server = (await getManagedServers())?.find((s) => s.id === serverId);
  if (!server) redirect("/dashboard");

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
