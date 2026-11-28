import { Avatar, Card } from "@heroui/react";
import { buttonVariants } from "@heroui/styles";
import Link from "next/link";
import type { ListedServer, Server } from "@/lib/discord/guilds";
import { inviteUrl } from "@/lib/discord/invite";

function ServerIcon({ server, className }: { server: Server; className?: string }) {
  return (
    <Avatar size="lg" className={className}>
      <Avatar.Image alt="" src={server.iconUrl ?? undefined} />
      <Avatar.Fallback>{server.name[0]}</Avatar.Fallback>
    </Avatar>
  );
}

function ServerAction({ server }: { server: ListedServer }) {
  const className = "ms-auto shrink-0";

  if (!server.hasBot) {
    return (
      <a
        href={inviteUrl(process.env.DISCORD_CLIENT_ID as string, server.id)}
        target="_blank"
        rel="noreferrer"
        aria-label={`Invite the bot to ${server.name}`}
        className={buttonVariants({ size: "sm", variant: "secondary", className })}
      >
        Invite
      </a>
    );
  }

  return (
    <Link
      href={`/dashboard/${server.id}`}
      aria-label={`Manage ${server.name}`}
      className={buttonVariants({ size: "sm", className })}
    >
      Manage
    </Link>
  );
}

export function ServerCard({ server }: { server: ListedServer }) {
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
        <ServerAction server={server} />
      </Card.Footer>
    </Card>
  );
}
