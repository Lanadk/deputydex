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
const PORT_FILES = ["app/domains/*/repositories/*.ts", "app/domains/*/gateways/*.ts"];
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
const NO_PRISMA = {
  regex: "^@prisma/|/generated/prisma(/|$)",
  message: rule("ARCH-04", "Prisma ne s'importe que dans app/infrastructure : définissez un port dans le domaine et faites-le implémenter par l'infra."),
};
const NO_UI_INFRA = {
  regex: `${APP}infrastructure(/|$)`,
  message: rule("ARCH-08", "L'UI n'importe pas l'infrastructure : passez par une gateway (app/(ui)/gateways) et une route API."),
};
const NO_UI_USE_CASE = {
  regex: `${APP}domains/[^/]+/use-cases(/|$)`,
  message: rule("ARCH-09", "L'UI n'appelle pas un use-case serveur : passez par une gateway et une route API (seuls les page.tsx serveur le font)."),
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
const EVERYWHERE_IMPORTS = [NO_UNWRAP];
const UI_IMPORTS = [NO_UI_INFRA, NO_UI_USE_CASE, NO_UI_API, NO_PRISMA, ...EVERYWHERE_IMPORTS];
const LIB_IMPORTS = [
  ...UI_IMPORTS,
  {
    regex: "^next/(navigation|link|router)$",
    message: rule("LIB-05", "La component library ne dépend pas du routage Next : utilisez `<a href>` et des callbacks, la page fait la navigation."),
  },
];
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
const NO_OUTSIDE_LIB = {
  regex: "^@/app/(?!\\(ui\\)/component-library/)",
  message: rule("LIB-08", "La component library ne dépend que d'elle-même et de paquets npm : déplacez le code générique dans la lib, ou passez la valeur métier en props."),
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
  {
    selector: "CallExpression[callee.name='cachedRead'] CallExpression[callee.name=/UseCase$/]",
    message: rule("ERR-08", "Un use-case se met en cache avec cachedResult, pas cachedRead : cachedRead garderait un DB_ERROR en cache pendant tout le TTL."),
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

  // Frontières de l'architecture hexagonale (voir docs/1.CLEAN-ARCHI_server_side.md).
  // Tout ce bloc et les suivants sont vérifiés en CI (job `lint`) : voir
  // docs/9.CONFORMITE.md pour la liste des règles et ce qui reste à la revue.

  // Le domaine ne dépend ni de l'infrastructure, ni de l'UI, ni des routes, ni
  // de Next, React ou Prisma ; il ne fait ni fetch ni accès au DOM.
  {
    files: ["app/domains/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [
          {
            regex: `${APP}(infrastructure|\\(ui\\)|api)(/|$)`,
            message: rule("ARCH-01", "Le domaine ne dépend pas de l'infrastructure, de l'UI ni des routes : définissez le type dans le domaine (port, entité) et faites-le implémenter par l'infra."),
          },
          NO_NEXT,
          NO_REACT,
          NO_PRISMA,
          ...EVERYWHERE_IMPORTS,
        ],
      }],
      "no-restricted-globals": ["error",
        ...["fetch", "window", "document", "localStorage", "sessionStorage"].map((name) => ({
          name,
          message: rule("ARCH-05", "Le domaine ne fait ni appel HTTP ni accès au navigateur : déclarez un port (gateway, repository) que l'infra ou l'UI implémente."),
        })),
      ],
    },
  },
  // Result pattern (docs/2.RESULT-PATTERN_server_side.md) : le domaine renvoie
  // err(...) au lieu de lever, et ne journalise pas (fromRepository le fait).
  {
    files: ["app/domains/**/*.{ts,tsx}"],
    ignores: TESTS,
    rules: {
      "no-restricted-syntax": ["error",
        {
          selector: "ThrowStatement",
          message: rule("ERR-01", "Le domaine ne lève pas : renvoyez un Result (err(\"NOT_FOUND\"), err(\"INVALID_INPUT\")…). Une panne du repository devient DB_ERROR via fromRepository."),
        },
        noConsole("ERR-02", "Le domaine ne journalise pas : il renvoie un Result, fromRepository journalise les pannes."),
        ...EVERYWHERE_SYNTAX,
      ],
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
            message: rule("ARCH-06", "app/_shared est neutre : il ne dépend ni du métier, ni de l'infra, ni de l'UI, ni des routes. Déplacez le code dans la couche qui le possède."),
          },
          NO_REACT,
          NO_PRISMA,
          ...EVERYWHERE_IMPORTS,
        ],
      }],
    },
  },

  // L'infrastructure ne dépend ni de l'UI ni des routes.
  {
    files: ["app/infrastructure/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [
          {
            regex: `${APP}(\\(ui\\)|api)(/|$)`,
            message: rule("ARCH-07", "L'infrastructure implémente les ports du domaine : elle ne dépend ni de l'UI ni des routes."),
          },
          ...EVERYWHERE_IMPORTS,
        ],
      }],
    },
  },
  // Un repository lève en gardant la cause, sans journaliser (le use-case le fait).
  {
    files: ["app/infrastructure/**/repositories/*.ts"],
    ignores: TESTS,
    rules: {
      "no-restricted-syntax": ["error",
        {
          selector: "ThrowStatement > NewExpression[callee.name='Error'][arguments.length<2]",
          message: rule("ERR-03", "Un repository lève en gardant la cause : `throw new Error(message, { cause: error })`."),
        },
        noConsole("ERR-04", "Un repository ne journalise pas : il lève, fromRepository journalise la panne."),
        ...EVERYWHERE_SYNTAX,
      ],
    },
  },

  // Une route passe par le repository de l'infra, jamais par Prisma directement.
  {
    files: ["app/api/**/*.ts"],
    ignores: TESTS,
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [
          NO_PRISMA,
          { regex: `${APP}infrastructure/db/prisma(/|$)`, message: NO_PRISMA.message },
          ...EVERYWHERE_IMPORTS,
        ],
      }],
    },
  },

  // Une route ne met pas un use-case dans un try/catch : ses pannes arrivent
  // déjà en DB_ERROR, et resultToResponse est le seul à choisir le statut HTTP.
  // Un try autour d'un JSON.parse ou d'un req.json() reste permis.
  {
    files: ["app/api/**/route.ts"],
    rules: {
      "no-restricted-syntax": ["error",
        {
          selector: "TryStatement:has(CallExpression[callee.name=/UseCase$|^cachedResult$|^cachedRead$/])",
          message: rule("ERR-05", "Pas de try/catch autour d'un use-case dans une route : déclarez-la avec createReadRoute (ou cachedResult + resultToResponse)."),
        },
        ...EVERYWHERE_SYNTAX,
      ],
    },
  },

  // L'UI passe par les gateways. Exceptions : les page.tsx serveur, racines de
  // composition qui appellent un use-case avec son repository (generateMetadata),
  // et leurs tests qui mockent ce repository.
  // Le moteur de sections s'utilise par son index (ARCH-15) ; à l'intérieur, on
  // importe le module voulu : passer par l'index créerait un cycle.
  {
    files: ["app/(ui)/**/*.{ts,tsx}"],
    ignores: ["app/(ui)/**/page.tsx", "app/(ui)/section-engine/**", ...TESTS],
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
  // La component library ne dépend pas du routage Next (`<a href>` et callbacks,
  // pas `useRouter`). Le catalogue (/component-library et les page.tsx de démo)
  // n'est pas concerné.
  // Elle ne dépend que d'elle-même et de paquets npm : elle sera extraite en
  // paquet (lana-ui).
  {
    files: ["app/(ui)/component-library/{_core,_demo,atoms,molecules,organisms,template,external}/**/*.{ts,tsx}"],
    ignores: ["app/(ui)/**/page.tsx", ...TESTS],
    rules: {
      "no-restricted-imports": ["error", { patterns: [...LIB_IMPORTS, NO_OUTSIDE_LIB] }],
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
  // Graphiques à la demande (docs/4.CONFIG-DRIVEN_client_side.md) : hors du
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
          message: rule("PERF-01", "Importez la version Lazy… de molecules/chart/lazy-charts (ou `import type` pour un type seul) : un import direct charge @mui/x-charts dans le JS initial de la page."),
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
  // Un organism n'assemble que des molecules et des atoms (docs/3.COMPONENT-LIBRARY_client_side.md) :
  // un contrôle écrit à la main est une molecule qui manque à la lib.
  {
    files: ["app/(ui)/component-library/organisms/**/*-lib.tsx"],
    ignores: TESTS,
    rules: {
      "no-restricted-syntax": ["error",
        ...UI_SYNTAX,
        {
          selector: "JSXOpeningElement[name.name=/^(button|input|select|textarea|label|fieldset|details|summary|dialog)$/]",
          message: rule("LIB-06", "Un organism n'assemble que des molecules et des atoms : pas de contrôle écrit à la main (bouton, champ, curseur, radio, dépliant). Utilisez l'atom ou la molecule de la lib (ButtonLib, RangeStepperLib, RadioCardsLib, AccordionLib…), ou créez la molecule qui manque, avec sa démo."),
        },
      ],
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
          [`app/domains/*/mappers/${NOT_TEST}`]: "*.mapper",
          [`app/domains/*/use-cases/${NOT_TEST}`]: "*.use-case",
          [`app/domains/*/filters/${NOT_TEST}`]: "*.filters",
          [`app/infrastructure/*/repositories/${NOT_TEST}`]: "*.repository",
          [`app/*/gateways/*/${NOT_TEST}`]: "*.gateway",
        },
        { errorMessage: rule("NOM-02", "Le fichier {{ target }} doit être en kebab-case, avec le suffixe du rôle de son dossier (.dto, .use-case, .repository…).") },
      ],
    },
  },
  // Exception : un port (interface du domaine) porte le nom de son interface.
  {
    files: PORT_FILES,
    plugins: { "check-file": checkFile },
    rules: {
      "check-file/filename-naming-convention": ["error",
        { "app/**/*.ts": "I+([A-Za-z0-9])@(Repository|Gateway)" },
        { errorMessage: rule("NOM-03", "Le port {{ target }} se nomme I…Repository.ts ou I…Gateway.ts, comme l'interface qu'il exporte.") },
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
    // eslint-config-next : sans ça, lint après un `test:coverage` ou un
    // `prisma:generate` local fait exploser eslint sur du code généré/vendor.
    "coverage/**",
    "app/infrastructure/db/generated/**",
  ]),
]);

export default eslintConfig;
