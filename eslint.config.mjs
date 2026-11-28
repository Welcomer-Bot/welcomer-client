import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Hexagonal boundaries: the core of a module depends on nothing outside it
  {
    files: ["modules/*/{domain,ports,use-cases}.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "next",
                "next/*",
                "react",
                "server-only",
                "better-auth*",
                "discord-api-types*",
                "@welcomer-bot/api-client*",
                "@/*",
                "./adapters/*",
                "./data",
                "./ui/*",
              ],
              message: "The module core reaches the outside through its ports.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["app/**", "components/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/modules/*/adapters/*", "@/modules/*/ports", "@/modules/*/use-cases"],
              message: "Go through the module's data.ts or ui/.",
            },
          ],
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
