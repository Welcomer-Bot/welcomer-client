import { Avatar, Button, Skeleton } from "@heroui/react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/lib/actions";
import { getCurrentUser } from "@/lib/session";
import { SessionRefresh } from "./session-refresh";

async function SignedInUser() {
  const user = await getCurrentUser();

  return (
    <div className="flex items-center gap-3">
      <SessionRefresh />
      <Avatar size="sm">
        <Avatar.Image alt="" src={user.image ?? undefined} />
        <Avatar.Fallback>{user.name[0]}</Avatar.Fallback>
      </Avatar>
      <span className="hidden sm:inline">{user.name}</span>
      <form action={signOut}>
        <Button type="submit" size="sm" variant="tertiary">
          Sign out
        </Button>
      </form>
    </div>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/70 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4">
        <Link href="/dashboard" className="flex items-center gap-2 font-bold">
          <Image src="/logo.svg" alt="" width={40} height={40} />
          Welcomer
        </Link>
        <nav className="flex items-center gap-4">
          <a href="https://discord.gg/7TGc5ZZ7aM" target="_blank" rel="noreferrer" className="text-sm text-muted">
            Support
          </a>
          <Suspense fallback={<Skeleton className="size-8 rounded-full" />}>
            <SignedInUser />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}
