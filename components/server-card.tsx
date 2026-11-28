import { Avatar, Card } from "@heroui/react";
import { buttonVariants } from "@heroui/styles";
import Link from "next/link";
import type { Server } from "@/lib/discord/guilds";

function ServerIcon({ server, className }: { server: Server; className?: string }) {
  return (
    <Avatar size="lg" className={className}>
      <Avatar.Image alt="" src={server.iconUrl ?? undefined} />
      <Avatar.Fallback>{server.name[0]}</Avatar.Fallback>
    </Avatar>
  );
}

export function ServerCard({ server }: { server: Server }) {
  return (
    <Card className="w-[350px] max-w-full gap-0 p-0">
      <div className="relative flex h-[120px] items-center justify-center overflow-hidden rounded-t-[inherit]">
        <div
          aria-hidden
          className="absolute inset-0 bg-cover bg-center opacity-70 blur-[10px]"
          style={{ backgroundImage: `url(${server.bannerUrl ?? "/logo.svg"})` }}
        />
        <ServerIcon server={server} className="size-16" />
      </div>
      <Card.Footer className="gap-3 p-4">
        <ServerIcon server={server} />
        <Card.Title className="truncate">{server.name}</Card.Title>
        <Link
          href={`/dashboard/${server.id}`}
          aria-label={`Manage ${server.name}`}
          className={buttonVariants({ size: "sm", className: "ms-auto shrink-0" })}
        >
          Manage
        </Link>
      </Card.Footer>
    </Card>
  );
}
