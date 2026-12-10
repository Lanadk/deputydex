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
const TESTS = ["app/**/*.test.{ts,tsx}", "app/**/*.test-helpers.{ts,tsx}"];

// Imports interdits, partagés entre plusieurs couches. Un import vers app/ peut
// passer par l'alias `@/app/` ou par un chemin relatif (`../`).
const APP = "^(@/app/|(\\.\\./)+)";
const NO_NEXT = { regex: "^next(/|$)", message: "Le domaine ne dépend pas de Next." };
const NO_REACT = { regex: "^react(-dom)?(/|$)", message: "Cette couche ne dépend pas de React (voir app/1.CLEAN-ARCHI_server_side.md)." };
const NO_PRISMA = {
  regex: "^@prisma/|/generated/prisma(/|$)",
  message: "Prisma ne s'importe que dans app/infrastructure : définissez un port dans le domaine et faites-le implémenter par l'infra.",
};
const NO_UI_INFRA = {
  regex: `${APP}infrastructure(/|$)`,
  message: "L'UI n'importe pas l'infrastructure : passez par une gateway (app/(ui)/gateways) et une route API.",
};
const NO_UI_USE_CASE = {
  regex: `${APP}domains/[^/]+/use-cases(/|$)`,
  message: "L'UI n'appelle pas un use-case serveur : passez par une gateway et une route API (seuls les page.tsx serveur le font).",
};
const NO_UI_API = {
  regex: `${APP}api(/|$)`,
  message: "L'UI n'importe pas les routes API : elle les appelle en HTTP via une gateway.",
};
const UI_IMPORTS = [NO_UI_INFRA, NO_UI_USE_CASE, NO_UI_API, NO_PRISMA];

// Syntaxe interdite (no-restricted-syntax). Une seule config de cette règle
// s'applique à un fichier : les blocs plus bas ne se recouvrent pas.
const NO_CATCH_CONSOLE = {
  selector: "CallExpression[callee.property.name='catch'] > MemberExpression.arguments[object.name='console']",
  message: "Pas de `.catch(console.*)` : un chargement en échec affiche ErrorStateLib (useAsyncData / useFetchSectionData), un échec en arrière-plan passe par useNotifications().",
};
// `#22c55e` seul, `rgba(…)` / `hsl(…)` n'importe où, ou une classe Tailwind
// arbitraire `bg-[#13131f]`.
const HEX_COLOR = "/^#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/";
const EMBEDDED_COLOR = "/(rgba?|hsla?)\\(|\\[#[0-9a-fA-F]{3,8}\\]/";
const COLOR_MESSAGE = "Pas de couleur en dur : utilisez un token de app/globals.css (`var(--token)`), défini dans les trois thèmes, au besoin via un adapter (voir vote-position.adapter.ts).";
const NO_HARDCODED_COLOR = [
  { selector: `Literal[value=${HEX_COLOR}]`, message: COLOR_MESSAGE },
  { selector: `Literal[value=${EMBEDDED_COLOR}]`, message: COLOR_MESSAGE },
  { selector: `TemplateElement[value.raw=${EMBEDDED_COLOR}]`, message: COLOR_MESSAGE },
];
// Dette connue : couleurs en dur antérieures à la règle. À retirer de la liste
// quand le fichier passe aux tokens ; n'y ajouter aucun nouveau fichier.
// (`?` remplace les crochets des segments dynamiques, que le glob lirait comme une classe.)
const HARDCODED_COLOR_DEBT = [
  "app/(ui)/(views)/(db)/deputes/?uid?/config.ts",
  "app/(ui)/(views)/(db)/groupes/?code?/config.ts",
  "app/(ui)/component-library/molecules/group-mini-card/group-mini-card-lib.tsx",
  "app/(ui)/component-library/template/sections/block-section/_renderers/block-activity-calendar-renderer.tsx",
  "app/(ui)/components/groups/group-card.tsx",
  "app/(ui)/components/hemicycle/hemicycle-indicateurs.ts",
];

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

  // Frontières de l'architecture hexagonale (voir app/1.CLEAN-ARCHI_server_side.md).
  // Tout ce bloc et les suivants sont vérifiés en CI (job `conformite`) : voir
  // app/9.CONFORMITE.md pour la liste des règles et ce qui reste à la revue.

  // Le domaine ne dépend ni de l'infrastructure, ni de l'UI, ni des routes, ni
  // de Next, React ou Prisma ; il ne fait ni fetch ni accès au DOM.
  {
    files: ["app/domains/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [
          {
            regex: `${APP}(infrastructure|\\(ui\\)|api)(/|$)`,
            message: "Le domaine ne dépend pas de l'infrastructure, de l'UI ni des routes : définissez le type dans le domaine (port, entité) et faites-le implémenter par l'infra.",
          },
          NO_NEXT,
          NO_REACT,
          NO_PRISMA,
        ],
      }],
      "no-restricted-globals": ["error",
        ...["fetch", "window", "document", "localStorage", "sessionStorage"].map((name) => ({
          name,
          message: "Le domaine ne fait ni appel HTTP ni accès au navigateur : déclarez un port (gateway, repository) que l'infra ou l'UI implémente.",
        })),
      ],
    },
  },
  // Result pattern (app/2.RESULT-PATTERN_server_side.md) : le domaine renvoie
  // err(...) au lieu de lever, et ne journalise pas (fromRepository le fait).
  {
    files: ["app/domains/**/*.{ts,tsx}"],
    ignores: TESTS,
    rules: {
      "no-restricted-syntax": ["error", {
        selector: "ThrowStatement",
        message: "Le domaine ne lève pas : renvoyez un Result (err(\"NOT_FOUND\"), err(\"INVALID_INPUT\")…). Une panne du repository devient DB_ERROR via fromRepository.",
      }],
      "no-console": "error",
    },
  },

  // _shared est neutre : ni React, ni Prisma, ni métier, ni UI, ni infra, ni routes.
  // Next reste permis (cache, NextResponse).
  {
    files: ["app/_shared/**/*.{ts,tsx}"],
    ignores: TESTS,
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [
          {
            regex: `${APP}(domains|infrastructure|\\(ui\\)|api)(/|$)`,
            message: "app/_shared est neutre : il ne dépend ni du métier, ni de l'infra, ni de l'UI, ni des routes. Déplacez le code dans la couche qui le possède.",
          },
          NO_REACT,
          NO_PRISMA,
        ],
      }],
    },
  },

  // L'infrastructure ne dépend ni de l'UI ni des routes.
  {
    files: ["app/infrastructure/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [{
          regex: `${APP}(\\(ui\\)|api)(/|$)`,
          message: "L'infrastructure implémente les ports du domaine : elle ne dépend ni de l'UI ni des routes.",
        }],
      }],
    },
  },
  // Un repository lève en gardant la cause, sans journaliser (le use-case le fait).
  {
    files: ["app/infrastructure/**/repositories/*.ts"],
    ignores: TESTS,
    rules: {
      "no-restricted-syntax": ["error", {
        selector: "ThrowStatement > NewExpression[callee.name='Error'][arguments.length<2]",
        message: "Un repository lève en gardant la cause : `throw new Error(message, { cause: error })`.",
      }],
      "no-console": "error",
    },
  },

  // Une route ne met pas un use-case dans un try/catch : ses pannes arrivent
  // déjà en DB_ERROR, et resultToResponse est le seul à choisir le statut HTTP.
  // Un try autour d'un JSON.parse ou d'un req.json() reste permis.
  {
    files: ["app/api/**/route.ts"],
    rules: {
      "no-restricted-syntax": ["error", {
        selector: "TryStatement:has(CallExpression[callee.name=/UseCase$|^cachedResult$|^cachedRead$/])",
        message: "Pas de try/catch autour d'un use-case dans une route : déclarez-la avec createReadRoute (ou cachedResult + resultToResponse).",
      }],
    },
  },

  // L'UI passe par les gateways. Exceptions : les page.tsx serveur, racines de
  // composition qui appellent un use-case avec son repository (generateMetadata),
  // et leurs tests qui mockent ce repository.
  {
    files: ["app/(ui)/**/*.{ts,tsx}"],
    ignores: ["app/(ui)/**/page.tsx", ...TESTS],
    rules: {
      "no-restricted-imports": ["error", { patterns: UI_IMPORTS }],
    },
  },
  // La component library ne dépend pas du routage Next (`<a href>` et callbacks,
  // pas `useRouter`). Le catalogue (/component-library et les page.tsx de démo)
  // n'est pas concerné.
  {
    files: ["app/(ui)/component-library/{atoms,molecules,organisms,template,external}/**/*.{ts,tsx}"],
    ignores: ["app/(ui)/**/page.tsx", ...TESTS],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [
          ...UI_IMPORTS,
          {
            regex: "^next/(navigation|link|router)$",
            message: "La component library ne dépend pas du routage Next : utilisez `<a href>` et des callbacks, la page fait la navigation.",
          },
        ],
      }],
    },
  },
  // Graphiques à la demande (app/4.CONFIG-DRIVEN_client_side.md) : hors du
  // dossier des graphiques, on importe `lazy-charts` ; un graphique importé
  // directement remet @mui/x-charts dans le JS initial de la page. Les types
  // restent importables en `import type`. L'outil de perf, local, n'est pas concerné.
  {
    files: ["app/(ui)/**/*.{ts,tsx}"],
    ignores: [
      "app/(ui)/component-library/molecules/chart/**",
      "app/(ui)/components/dev-perf/**",
      ...TESTS,
    ],
    rules: {
      "@typescript-eslint/no-restricted-imports": ["error", {
        patterns: [{
          group: ["**/component-library/molecules/chart/*-chart/*-lib"],
          allowTypeImports: true,
          message: "Importez la version Lazy… de molecules/chart/lazy-charts (ou `import type` pour un type seul) : un import direct charge @mui/x-charts dans le JS initial de la page.",
        }],
      }],
    },
  },
  // Chargement en erreur et couleurs du design system (app/9.CONFORMITE.md, « Thèmes »).
  // La palette des groupes (app/(ui)/theme) est la source des couleurs de groupe.
  {
    files: ["app/(ui)/**/*.{ts,tsx}"],
    ignores: ["app/(ui)/theme/**", ...TESTS],
    rules: {
      "no-restricted-syntax": ["error", NO_CATCH_CONSOLE, ...NO_HARDCODED_COLOR],
    },
  },
  {
    files: HARDCODED_COLOR_DEBT,
    rules: {
      "no-restricted-syntax": ["error", NO_CATCH_CONSOLE],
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
