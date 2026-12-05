import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import checkFile from "eslint-plugin-check-file";

// Conventions de nommage : voir app/8.NAMING-CONVENTIONS.md.
const KEBAB = "+([a-z0-9])*(-+([a-z0-9]))";
const KEBAB_WITH_SUFFIXES = `${KEBAB}*(.${KEBAB})`;
// kebab, (groupe-de-routes), [segmentDynamique], _prive. Le preset
// NEXT_JS_APP_ROUTER_CASE refuse un chiffre en tête (`3d-card`).
const FOLDER = `@(${KEBAB}|\\(${KEBAB}\\)|\\[+([a-zA-Z0-9])\\]|_${KEBAB})`;
const PORT_FILES = ["app/domains/*/repositories/*.ts", "app/domains/*/gateways/*.ts"];
const NOT_TEST = "!(*.test|*.test-helpers).ts";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,

  {
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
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

  {
    files: ["app/**/*.{ts,tsx}"],
    ignores: PORT_FILES,
    plugins: { "check-file": checkFile },
    rules: {
      "check-file/folder-naming-convention": ["error", {
        "app/**/": FOLDER,
      }],
      "check-file/filename-naming-convention": ["error", {
        "app/**/*.{ts,tsx}": KEBAB_WITH_SUFFIXES,
        [`app/domains/*/dto/${NOT_TEST}`]: "*.dto",
        [`app/domains/*/entities/${NOT_TEST}`]: "*.entity",
        [`app/domains/*/mappers/${NOT_TEST}`]: "*.mapper",
        [`app/domains/*/use-cases/${NOT_TEST}`]: "*.use-case",
        [`app/domains/*/filters/${NOT_TEST}`]: "*.filters",
        [`app/infrastructure/*/repositories/${NOT_TEST}`]: "*.repository",
        [`app/*/gateways/*/${NOT_TEST}`]: "*.gateway",
      }],
    },
  },
  // Exception : un port (interface du domaine) porte le nom de son interface.
  {
    files: PORT_FILES,
    plugins: { "check-file": checkFile },
    rules: {
      "check-file/filename-naming-convention": ["error", {
        "app/**/*.ts": "I+([A-Za-z0-9])@(Repository|Gateway)",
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
