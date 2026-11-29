import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const restrict = (...patterns) => ({
  "@typescript-eslint/no-restricted-imports": ["error", { patterns }],
});
const otherModuleInternals = {
  regex: "^@/modules/[^/]+/|^\\.\\./\\.\\./",
  message: "Import another module through its index.ts.",
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Boundaries. A later block replaces the rule of an earlier one, so each lists all its patterns
  {
    files: ["app/**", "components/**"],
    rules: restrict({
      regex: "^@/modules/[^/]+/(?!components/)",
      message: "Go through the module's index.ts or components/.",
    }),
  },
  { files: ["modules/**"], ignores: ["**/__tests__/**"], rules: restrict(otherModuleInternals) },
  {
    files: ["modules/*/*.service.ts"],
    rules: restrict(otherModuleInternals, {
      regex: "\\.api$|^@/lib/|^next(/|$)|^server-only$",
      message: "A service receives its adapters as parameters.",
    }),
  },
  {
    files: ["modules/*/*.model.ts"],
    rules: restrict({
      regex: ".",
      allowTypeImports: true,
      message: "A model imports types only.",
    }),
  },
  // Rights live in access: it depends on no other module
  {
    files: ["modules/access/**"],
    ignores: ["**/__tests__/**"],
    rules: restrict({ regex: "^@/(modules|app|components)/", message: "access depends on no other module." }),
  },
  {
    files: ["modules/access/access.service.ts"],
    rules: restrict(
      { regex: "^@/|^\\.\\./|\\.api$|^next(/|$)|^server-only$", message: "A service receives its adapters as parameters." },
    ),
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
