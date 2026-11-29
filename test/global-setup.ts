import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";

/** Applies the migrations to the test database once, before the integration tests. */
export default function setup() {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) {
    throw new Error("TEST_DATABASE_URL must point to a PostgreSQL database the tests may truncate.");
  }
  // Run the installed CLI with this Node: no executable is looked up in PATH
  const prisma = createRequire(import.meta.url).resolve("prisma/build/index.js");
  execFileSync(process.execPath, [prisma, "migrate", "deploy", "--config", "prisma7.config.ts"], {
    env: { ...process.env, DATABASE_URL: url },
    stdio: "inherit",
  });
}
