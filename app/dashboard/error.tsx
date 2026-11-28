"use client";
import { Button } from "@heroui/react";

export default function DashboardError({ unstable_retry }: { unstable_retry: () => void }) {
  return (
    <main className="flex flex-col items-center gap-3 py-16 text-center">
      <p>Your servers could not be loaded.</p>
      <Button onPress={() => unstable_retry()}>Try again</Button>
    </main>
  );
}
