import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import checkFile from "eslint-plugin-check-file";

// Conventions de nommage : voir docs/8.NAMING-CONVENTIONS.md.
const KEBAB = "+([a-z0-9])*(-+([a-z0-9]))";
const KEBAB_WITH_SUFFIXES = `${KEBAB}*(.${KEBAB})`;
// kebab, (groupe-de-routes), [segmentDynamique], _prive. Le preset
// NEXT_JS_APP_ROUTER_CASE refuse un chiffre en tête (`3d-card`).
const FOLDER = `@(${KEBAB}|\\(${KEBAB}\\)|\\[+([a-zA-Z0-9])\\]|_${KEBAB})`;
const PORT_FILES = ["app/domains/*/gateways/*.ts"];
const NOT_TEST = "!(*.test|*.test-helpers).ts";
const TESTS = ["app/**/*.test.{ts,tsx}", "app/**/*.test-helpers.{ts,tsx}"];

// Chaque règle du projet a un identifiant (ARCH-01, ERR-03…) répété dans son
// message : quand le lint échoue, il donne le thème et la règle à lire dans
// docs/9.CONFORMITE.md. Même numérotation dans scripts/check-conventions.ts.
const THEMES = {
  ARCH: "Architecture",
  ERR: "Erreurs",
  NOM: "Nommage",
  LIB: "Component library",
  THEME: "Thèmes",
  PERF: "Performance et pages",
  TS: "TypeScript",
};
const rule = (id, text) => `[${id} · ${THEMES[id.split("-")[0]]}] ${text} → docs/9.CONFORMITE.md`;

// Imports interdits, partagés entre plusieurs couches. Un import vers app/ peut
// passer par l'alias `@/app/` ou par un chemin relatif (`../`).
const APP = "^(@/app/|(\\.\\./)+)";
const NO_NEXT = { regex: "^next(/|$)", message: rule("ARCH-02", "Le domaine ne dépend pas de Next.") };
const NO_REACT = { regex: "^react(-dom)?(/|$)", message: rule("ARCH-03", "Le domaine et _shared ne dépendent pas de React.") };
const NO_DATABASE = {
  regex: "^(@prisma/|prisma$|pg$)",
  message: rule("ARCH-04", "Le site n'accède pas à la base : ajoutez la lecture à deputydex-api, puis une gateway (app/(ui)/gateways)."),
};
const NO_UI_API = {
  regex: `${APP}api(/|$)`,
  message: rule("ARCH-10", "L'UI n'importe pas les routes API : elle les appelle en HTTP via une gateway."),
};
const NO_UNWRAP = {
  regex: "result-pattern/result$",
  importNames: ["unwrap"],
  message: rule("ERR-07", "Pas de `unwrap` : il lève sur un échec. Testez le Result (`isErr`), ou utilisez `unwrapOr` / `unwrapOrElse`."),
};
// Une seule config de no-restricted-imports s'applique à un fichier : chaque
// bloc qui la redéfinit reprend ces motifs, valables partout.
const EVERYWHERE_IMPORTS = [NO_UNWRAP, NO_DATABASE];
const UI_IMPORTS = [NO_UI_API, ...EVERYWHERE_IMPORTS];
const NO_SECTION_ENGINE_DEEP = {
  regex: "section-engine/(?!loader$)",
  message: rule("ARCH-15", "Hors du moteur de sections, importez son API publique : `@/app/(ui)/section-engine` (déclaration : defineSection, registries, types) ou `@/app/(ui)/section-engine/loader` (rendu : SectionBlockLoader), pas ses sous-dossiers. Un export qui manque s'ajoute à index.ts."),
};
const NO_SECTION_ENGINE_INDEX = {
  regex: "section-engine(/loader)?$",
  message: rule("ARCH-15", "Dans le moteur de sections, importez le module voulu, pas son API publique (index.ts, loader.ts) : elle réexporte le moteur, l'importer de l'intérieur crée un cycle."),
};
// Le moteur ne connaît pas l'application : elle lui donne ses blocs, ses cartes, sa mesure et ses liens.
const NO_APP_IN_ENGINE = {
  regex: "^@/app/\\(ui\\)/(components|gateways|_shared/(dev-perf|statistics))/|section-engine/site-",
  message: rule("ARCH-17", "Le cœur du moteur de sections n'importe rien de propre au site : déclarez-le dans site-engine.tsx, site-cards.tsx ou site-extensions.tsx."),
};

// Syntaxe interdite (no-restricted-syntax). Une seule config de cette règle
// s'applique à un fichier : les blocs plus bas ne se recouvrent pas.
// `console.*` passe par ici plutôt que par no-console, qui n'accepte pas de message.
const noConsole = (id, text) => ({ selector: "CallExpression[callee.object.name='console']", message: rule(id, text) });
// legislature_snapshot dit dans quelle archive de l'AN une ligne a été trouvée, pas sa législature.
const SNAPSHOT = "/legislature_?snapshot/i";
const NO_LEGISLATURE_SNAPSHOT = [
  `Identifier[name=${SNAPSHOT}]`,
  `Literal[value=${SNAPSHOT}]`,
  `TemplateElement[value.raw=${SNAPSHOT}]`,
].map((selector) => ({
  selector,
  message: rule("ARCH-16", "legislature_snapshot est un champ technique d'import, pas la législature de la donnée : utilisez la colonne `legislature` de la table (ou de sa table parente)."),
}));
// Comme EVERYWHERE_IMPORTS : chaque bloc qui redéfinit no-restricted-syntax reprend ces sélecteurs.
const EVERYWHERE_SYNTAX = [
  ...NO_LEGISLATURE_SNAPSHOT,
  {
    selector: "CallExpression[callee.property.name=/^reduce(Right)?$/][arguments.length=1]",
    message: rule("TS-04", "Pas de `reduce` sans valeur initiale (il lève sur un tableau vide) : passez-en une, ou utilisez maxBy / minBy (app/_shared/utils/max-by.ts)."),
  },
];
const NO_CATCH_CONSOLE = {
  selector: "CallExpression[callee.property.name='catch'] > MemberExpression.arguments[object.name='console']",
  message: rule("ERR-06", "Pas de `.catch(console.*)` : un chargement en échec affiche ErrorStateLib (useAsyncData / useFetchSectionData), un échec en arrière-plan passe par useNotifications()."),
};
// `#22c55e` seul ou dans une chaîne CSS, `rgba(…)` / `hsl(…)` n'importe où, une classe Tailwind
// arbitraire `bg-[#13131f]`, une classe de la palette Tailwind (`text-white`, `bg-gray-50`, fixes
// quel que soit le thème) ou un nom de couleur (`"white"`) dans un style ou un attribut SVG.
// (Les regex d'esquery n'acceptent pas de `/` : `text-white/60` est pris par le `\b`.)
const HEX_COLOR = "/^#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/";
const EMBEDDED_COLOR = "/(rgba?|hsla?)\\(|\\[#[0-9a-fA-F]{3,8}\\]|[\\s:(,]#[0-9a-fA-F]{3,8}\\b/";
const TAILWIND_PALETTE_CLASS = "/(^|[\\s:])(text|bg|border|ring|divide|outline|fill|stroke|from|via|to|decoration|placeholder|caret|shadow)-(white|black|slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)(-[0-9]{2,3})?\\b/";
const NAMED_COLOR = "/^(white|black|red|green|blue|yellow|orange|purple|pink|gray|grey)$/i";
const COLOR_PROPERTY = "/^(color|background|backgroundColor|borderColor|outlineColor|fill|stroke)$/";
const COLOR_MESSAGE = rule("THEME-01", "Pas de couleur en dur : utilisez un token de app/(ui)/theme/ (`var(--token)`, classe utilitaire du thème), défini dans les trois thèmes, au besoin via un adapter (voir vote-position.adapter.ts).");
const NO_HARDCODED_COLOR = [
  { selector: `Literal[value=${HEX_COLOR}]`, message: COLOR_MESSAGE },
  { selector: `Literal[value=${EMBEDDED_COLOR}]`, message: COLOR_MESSAGE },
  { selector: `TemplateElement[value.raw=${EMBEDDED_COLOR}]`, message: COLOR_MESSAGE },
  { selector: `Literal[value=${TAILWIND_PALETTE_CLASS}]`, message: COLOR_MESSAGE },
  { selector: `TemplateElement[value.raw=${TAILWIND_PALETTE_CLASS}]`, message: COLOR_MESSAGE },
  { selector: `Property[key.name=${COLOR_PROPERTY}] > Literal[value=${NAMED_COLOR}]`, message: COLOR_MESSAGE },
  { selector: `JSXAttribute[name.name=${COLOR_PROPERTY}] > Literal[value=${NAMED_COLOR}]`, message: COLOR_MESSAGE },
];
const UI_SYNTAX = [NO_CATCH_CONSOLE, ...NO_HARDCODED_COLOR, ...EVERYWHERE_SYNTAX];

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

  {
    files: ["app/**/*.{ts,tsx}"],
    ignores: ["app/_shared/result-pattern/**"],
    rules: {
      "no-restricted-imports": ["error", { patterns: EVERYWHERE_IMPORTS }],
    },
  },
  {
    files: ["app/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": ["error", ...EVERYWHERE_SYNTAX],
    },
  },

  // Frontières de l'architecture (voir docs/1.CLEAN-ARCHI.md).
  // Tout ce bloc et les suivants sont vérifiés en CI (job `lint`) : voir
  // docs/9.CONFORMITE.md pour la liste des règles et ce qui reste à la revue.

  // Le domaine ne dépend ni de l'UI, ni des routes, ni de Next ou React ; il ne fait ni fetch ni accès au DOM.
  {
    files: ["app/domains/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [
          {
            regex: `${APP}(\\(ui\\)|api)(/|$)`,
            message: rule("ARCH-01", "Le domaine ne dépend ni de l'UI ni des routes : définissez le type dans le domaine."),
          },
          NO_NEXT,
          NO_REACT,
          ...EVERYWHERE_IMPORTS,
        ],
      }],
      "no-restricted-globals": ["error",
        ...["fetch", "window", "document", "localStorage", "sessionStorage"].map((name) => ({
          name,
          message: rule("ARCH-05", "Le domaine ne fait ni appel HTTP ni accès au navigateur : déclarez un port (gateway) que l'UI implémente."),
        })),
      ],
    },
  },
  // Le domaine renvoie un Result au lieu de lever, et ne journalise pas.
  {
    files: ["app/domains/**/*.{ts,tsx}"],
    ignores: TESTS,
    rules: {
      "no-restricted-syntax": ["error",
        {
          selector: "ThrowStatement",
          message: rule("ERR-01", "Le domaine ne lève pas : renvoyez un Result (err(\"NOT_FOUND\"), err(\"INVALID_INPUT\")…)."),
        },
        noConsole("ERR-02", "Le domaine ne journalise pas : il renvoie un Result."),
        ...EVERYWHERE_SYNTAX,
      ],
    },
  },

  // _shared est neutre : ni React, ni métier, ni UI, ni routes.
  // Next reste permis (cache, NextResponse).
  {
    files: ["app/_shared/**/*.{ts,tsx}"],
    ignores: TESTS,
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [
          {
            regex: `${APP}(domains|\\(ui\\)|api)(/|$)`,
            message: rule("ARCH-06", "app/_shared est neutre : il ne dépend ni du métier, ni de l'UI, ni des routes. Déplacez le code dans la couche qui le possède."),
          },
          NO_REACT,
          ...EVERYWHERE_IMPORTS,
        ],
      }],
    },
  },

  // L'UI passe par les gateways, pages serveur comprises.
  // Le moteur de sections s'utilise par son index (ARCH-15) ; à l'intérieur, on
  // importe le module voulu : passer par l'index créerait un cycle.
  {
    files: ["app/(ui)/**/*.{ts,tsx}"],
    ignores: ["app/(ui)/section-engine/**", ...TESTS],
    rules: {
      "no-restricted-imports": ["error", { patterns: [...UI_IMPORTS, NO_SECTION_ENGINE_DEEP] }],
    },
  },
  {
    files: ["app/(ui)/section-engine/**/*.{ts,tsx}"],
    ignores: TESTS,
    rules: {
      "no-restricted-imports": ["error", { patterns: [...UI_IMPORTS, NO_SECTION_ENGINE_INDEX] }],
    },
  },
  {
    files: ["app/(ui)/section-engine/{core,runtime}/**/*.{ts,tsx}"],
    ignores: TESTS,
    rules: {
      "no-restricted-imports": ["error", { patterns: [...UI_IMPORTS, NO_SECTION_ENGINE_INDEX, NO_APP_IN_ENGINE] }],
    },
  },
  // Un registry ne déclare que de l'affichage (docs/4.CONFIG-DRIVEN_client_side.md) :
  // la donnée se charge dans config.ts (fetch, loadItems).
  {
    files: ["app/(ui)/**/registry.{ts,tsx}"],
    ignores: TESTS,
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [
          ...UI_IMPORTS,
          NO_SECTION_ENGINE_DEEP,
          {
            regex: "(\\(ui\\)/|^(\\.\\./)+)gateways(/|$)",
            message: rule("ARCH-13", "Un registry déclare l'affichage, pas la donnée : appelez la gateway dans le fetch (ou le loadItems) de config.ts."),
          },
        ],
      }],
    },
  },
  // Graphiques à la demande (docs/4.CONFIG-DRIVEN_client_side.md) : on importe la version
  // Lazy… ; un graphique importé directement remet @mui/x-charts dans le JS initial de la
  // page. Les types restent importables en `import type`. L'outil de perf, local, n'est pas concerné.
  {
    files: ["app/(ui)/**/*.{ts,tsx}"],
    ignores: ["app/(ui)/components/dev-perf/**", ...TESTS],
    rules: {
      "@typescript-eslint/no-restricted-imports": ["error", {
        paths: [{
          name: "lana-ui/charts",
          importNames: ["BarChartLib", "StackedBarChartLib", "LineChartLib", "DashedLineChartLib", "PieChartLib", "DonutChartLib", "ScatterChartLib", "RadarChartLib"],
          allowTypeImports: true,
          message: rule("PERF-01", "Importez la version Lazy… de lana-ui/charts (ou `import type` pour un type seul) : un import direct charge @mui/x-charts dans le JS initial de la page."),
        }],
      }],
    },
  },
  // Chargement en erreur et couleurs du design system (docs/9.CONFORMITE.md, « Thèmes »).
  // La palette des groupes (app/(ui)/theme) est la source des couleurs de groupe.
  {
    files: ["app/(ui)/**/*.{ts,tsx}"],
    ignores: ["app/(ui)/theme/**", ...TESTS],
    rules: {
      "no-restricted-syntax": ["error", ...UI_SYNTAX],
    },
  },
  // Une section se déclare par defineSection (docs/adr/0001-moteur-de-sections-type.md) :
  // la donnée de chaque bloc est vérifiée à la compilation, sans cast.
  {
    files: [
      "app/(ui)/**/config.ts",
      "app/(ui)/**/*.sections.ts",
      "app/(ui)/**/registry.{ts,tsx}",
    ],
    ignores: TESTS,
    rules: {
      "no-restricted-syntax": ["error",
        ...UI_SYNTAX,
        {
          selector: "TSAsExpression > TSAsExpression[typeAnnotation.type='TSUnknownKeyword']",
          message: rule("ARCH-14", "Pas de `as unknown as` dans une config de section : defineSection infère la donnée du fetch, corrigez le type de la donnée ou du bloc."),
        },
        {
          selector: "Property[key.name='gatewayFn']",
          message: rule("ARCH-14", "Pas de gatewayFn écrit à la main : déclarez la section avec defineSection({ fetch, blocks… })."),
        },
      ],
    },
  },

  {
    files: ["app/**/*.{ts,tsx}"],
    ignores: PORT_FILES,
    plugins: { "check-file": checkFile },
    rules: {
      "check-file/folder-naming-convention": ["error",
        { "app/**/": FOLDER },
        { errorMessage: rule("NOM-01", "Le dossier {{ target }} n'est pas en kebab-case (ou (groupe), [segment], _prive).") },
      ],
      "check-file/filename-naming-convention": ["error",
        {
          "app/**/*.{ts,tsx}": KEBAB_WITH_SUFFIXES,
          [`app/domains/*/dto/${NOT_TEST}`]: "*.dto",
          [`app/domains/*/entities/${NOT_TEST}`]: "*.entity",
          [`app/domains/*/filters/${NOT_TEST}`]: "*.filters",
          [`app/*/gateways/*/${NOT_TEST}`]: "*.gateway",
        },
        { errorMessage: rule("NOM-02", "Le fichier {{ target }} doit être en kebab-case, avec le suffixe du rôle de son dossier (.dto, .gateway…).") },
      ],
    },
  },
  // Exception : un port (interface du domaine) porte le nom de son interface.
  {
    files: PORT_FILES,
    plugins: { "check-file": checkFile },
    rules: {
      "check-file/filename-naming-convention": ["error",
        { "app/**/*.ts": "I+([A-Za-z0-9])Gateway" },
        { errorMessage: rule("NOM-03", "Le port {{ target }} se nomme I…Gateway.ts, comme l'interface qu'il exporte.") },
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
    // Artefacts locaux gitignored mais pas ignorés par défaut par
    // eslint-config-next : sans ça, lint après un `test:coverage` local fait exploser eslint sur du code généré.
    "coverage/**",
  ]),
]);

export default eslintConfig;
