import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Business rules stay pure
  {
    files: ["modules/*/*.model.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [{ group: ["*", "./*", "../*", "@/*"], message: "A model imports nothing." }] },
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
              group: ["@/modules/*/api/*", "@/modules/*/*.model", "@/modules/*/*.mapper"],
              message: "Go through the module's service or components/.",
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
