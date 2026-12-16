import type { Config } from 'jest'

const config: Config = {
    coverageProvider: 'v8',
    testEnvironment: 'jsdom',
    setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
    preset: 'ts-jest',
    transform: {
        '^.+\\.tsx?$': ['ts-jest', {
            tsconfig: {
                // Même runtime JSX que Next (automatique) : un fichier .tsx n'a
                // pas à importer React pour être testé (ex. les page.tsx serveur).
                jsx: 'react-jsx',
            },
        }],
        // lana-ui n'est publié qu'en ESM : Jest (CommonJS) doit le transpiler.
        '^.+\\.jsx?$': ['ts-jest', {
            tsconfig: {allowJs: true, jsx: 'react-jsx'},
        }],
    },
    transformIgnorePatterns: ['/node_modules/(?!(lana-ui|react-activity-calendar)/)'],
    moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/$1',
        // lana-ui n'exporte que la condition « import », que la résolution CommonJS de Jest ignore.
        '^lana-ui$': '<rootDir>/node_modules/lana-ui/dist/index.js',
        '^lana-ui/charts$': '<rootDir>/node_modules/lana-ui/dist/charts.js',
        '^react-syntax-highlighter(/.*)?$': '<rootDir>/__mocks__/react-syntax-highlighter.tsx',
        '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
        '^server-only$': '<rootDir>/__mocks__/server-only.ts',
        '^next/cache$': '<rootDir>/__mocks__/next-cache.ts',
    },
    // scripts/db_tests et scripts/github_actions_tests sont des scaffolds legacy
    // (code mort/commenté, cf. CLAUDE.md) — pas de vrais tests, on les exclut de
    // la collecte pour ne pas faire échouer `npm test` sur du code hors-sujet.
    testPathIgnorePatterns: ['<rootDir>/node_modules/', '<rootDir>/scripts/'],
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
    ],
}

export default config