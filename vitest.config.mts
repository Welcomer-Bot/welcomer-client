import { configDefaults, defineConfig } from "vitest/config";

const integration = "**/*.integration.test.ts";

export default defineConfig({
  // Resolves the `@/` alias from tsconfig.json
  resolve: { tsconfigPaths: true },
  test: {
    projects: [
      {
        extends: true,
        test: { name: "unit", exclude: [...configDefaults.exclude, ".next/**", integration] },
      },
      {
        extends: true,
        test: {
          name: "integration",
          include: [integration],
          exclude: [...configDefaults.exclude, ".next/**"],
          globalSetup: ["./test/global-setup.ts"],
          env: { DATABASE_URL: process.env.TEST_DATABASE_URL ?? "" },
          // Tests share one database and empty it between tests
          fileParallelism: false,
        },
      },
    ],
  },
});
