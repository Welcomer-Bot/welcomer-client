"use client";
import { Button } from "@heroui/react";

export default function DashboardError({ retry }: { retry: () => void }) {
  return (
    <main className="flex flex-col items-center gap-3 py-16 text-center">
      <p>Your servers could not be loaded.</p>
      <Button onPress={() => retry()}>Try again</Button>
    </main>
  );
}
