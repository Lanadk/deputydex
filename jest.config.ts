import type { Config } from 'jest'

const config: Config = {
    coverageProvider: 'v8',
    testEnvironment: 'jsdom',
    setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
    preset: 'ts-jest',
    transform: {
        'node_modules[/\\\\]lana-ui[/\\\\].+\\.js$': ['ts-jest', { tsconfig: { allowJs: true, module: 'commonjs', target: 'es2022' }, diagnostics: false, isolatedModules: true }],
        '^.+\\.tsx?$': ['ts-jest', {
            tsconfig: {
                // Même runtime JSX que Next (automatique) : un fichier .tsx n'a
                // pas à importer React pour être testé (ex. les page.tsx serveur).
                jsx: 'react-jsx',
            },
        }],
    },
    transformIgnorePatterns: ['[/\\\\]node_modules[/\\\\](?!lana-ui[/\\\\])'],
    moduleNameMapper: {
        // Les tests rendent les composants de lana-ui en français, comme le site.
        '^@testing-library/react$': '<rootDir>/__mocks__/testing-library-react.tsx',
        // Paquet publié en modules ES seulement.
        '^lana-ui$': '<rootDir>/node_modules/lana-ui/dist/index.js',
        '^lana-ui/charts$': '<rootDir>/node_modules/lana-ui/dist/charts.js',
        '^react-syntax-highlighter/.+$': '<rootDir>/__mocks__/esm-seul-styles.ts',
        '^react-syntax-highlighter$': '<rootDir>/__mocks__/esm-seul.tsx',
        '^react-activity-calendar$': '<rootDir>/__mocks__/esm-seul.tsx',
        '^@/(.*)$': '<rootDir>/$1',
        '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
        '^server-only$': '<rootDir>/__mocks__/server-only.ts',
        '^next/cache$': '<rootDir>/__mocks__/next-cache.ts',
    },
    // scripts/db_tests et scripts/github_actions_tests sont des scaffolds legacy
    // (code mort/commenté, cf. CLAUDE.md) — pas de vrais tests, on les exclut de
    // la collecte pour ne pas faire échouer `npm test` sur du code hors-sujet.
    // Les autres tests de scripts/ (règles de conformité) sont lancés.
    testPathIgnorePatterns: ['<rootDir>/node_modules/', '<rootDir>/scripts/db_tests/', '<rootDir>/scripts/github_actions_tests/'],
    // Rapport de couverture pour consultation locale : un résumé dans le
    // terminal + une page HTML navigable (coverage/index.html). Pas de format
    // jacoco — c'est un format Java (outil JaCoCo) que Jest/Istanbul ne
    // produit pas ; l'équivalent XML cross-langage serait 'cobertura', à
    // activer plutôt si un outil CI (SonarQube, GitLab...) doit le consommer.
    // + lcov : lu par SonarQube Cloud (sonar.javascript.lcov.reportPaths).
    coverageReporters: ['text-summary', 'html', 'json-summary', 'lcov'],
    collectCoverageFrom: [
        'app/**/*.{ts,tsx}',
        '!app/**/*.d.ts',
        '!app/**/*.test.{ts,tsx}',
        '!app/infrastructure/db/generated/**',
        // Fichiers de types seuls (aucun code exécutable) : v8 les compterait comme entièrement non couverts.
        '!app/domains/**/{dto,entities}/**',
        '!app/domains/**/{repositories,gateways}/I*.ts',
        // Parenthèses échappées : micromatch lirait `(ui)` comme un groupe.
        '!app/\\(ui\\)/section-engine/**/*.types.ts',
    ],
}

export default config