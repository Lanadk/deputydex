import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,

  {
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
    },
  },

  {
    files: ["**/*.{ts,tsx,mts}"],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      "@typescript-eslint/switch-exhaustiveness-check": ["error", {
        considerDefaultExhaustiveForUnions: true,
        requireDefaultForNonUnion: false,
      }],
    },
  },

  // Frontières de l'architecture hexagonale (voir CLAUDE.md).
  // Le domaine ne dépend ni de l'infrastructure, ni de l'UI, ni des routes, ni de Next.
  {
    files: ["app/domains/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [
          {
            regex: "^(@/app/|(\\.\\./)+)(infrastructure|\\(ui\\)|api)(/|$)",
            message: "Le domaine ne dépend pas de l'infrastructure, de l'UI ni des routes : définissez le type dans le domaine (port, entité) et faites-le implémenter par l'infra.",
          },
          {
            regex: "^next(/|$)",
            message: "Le domaine ne dépend pas de Next.",
          },
        ],
      }],
    },
  },
  // L'UI passe par les gateways. Exceptions : les page.tsx serveur, racines de
  // composition qui appellent un use-case avec son repository (generateMetadata),
  // et leurs tests qui mockent ce repository.
  {
    files: ["app/(ui)/**/*.{ts,tsx}"],
    ignores: ["app/(ui)/**/page.tsx", "app/(ui)/**/*.test.{ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [
          {
            regex: "^(@/app/|(\\.\\./)+)infrastructure(/|$)",
            message: "L'UI n'importe pas l'infrastructure : passez par une gateway (app/(ui)/gateways) et une route API.",
          },
        ],
      }],
    },
  },

  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Artefacts locaux gitignored mais pas ignorés par défaut par
    // eslint-config-next : sans ça, lint après un `test:coverage` ou un
    // `prisma:generate` local fait exploser eslint sur du code généré/vendor.
    "coverage/**",
    "app/infrastructure/db/generated/**",
  ]),
]);

export default eslintConfig;
