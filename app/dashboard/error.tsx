"use client";
import { Button } from "@heroui/react";

export default function DashboardError({ retry }: { retry: () => void }) {
  return (
    <main className="flex flex-col items-center gap-3 py-16 text-center">
      <p>This page is temporarily unavailable.</p>
      <Button onPress={() => retry()}>Retry</Button>
    </main>
  );
}
