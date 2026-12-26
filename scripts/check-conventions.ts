/**
 * Contrôle de conformité aux conventions du projet (job CI `lint`).
 *
 * Complète ESLint pour ce qu'une règle de lint ne voit pas, faute de regarder
 * plusieurs fichiers à la fois : structure des dossiers, catalogue de la
 * component library, tokens CSS par thème. Chaque règle renvoie au document de
 * docs/ qui la définit ; la liste complète est dans docs/9.CONFORMITE.md.
 *
 * Usage : npm run check:conventions   (code de sortie 1 si une règle échoue)
 */
import fs from "node:fs";
import path from "node:path";
import { checkStyles, type SourceFile } from "./style-conventions";

/**
 * Identifiant de règle, partagé avec eslint.config.mjs et docs/9.CONFORMITE.md :
 * un échec en CI donne le thème et la règle à lire.
 */
const RULE_THEMES = {
    ARCH: "Architecture",
    NOM: "Nommage",
    LIB: "Component library",
    THEME: "Thèmes",
    CSS: "Styles",
    PERF: "Performance et pages",
} as const;
type RuleId = `${keyof typeof RULE_THEMES}-${string}`;

type Violation = { rule: RuleId; file: string; message: string; doc: string };

const ROOT = process.cwd(); // lancé depuis la racine du repo (npm run)
const APP = path.join(ROOT, "app");
const LIB = path.join(APP, "(ui)", "component-library");

const DOC = {
    archi: "docs/1.CLEAN-ARCHI_server_side.md",
    lib: "docs/3.COMPONENT-LIBRARY_client_side.md",
    naming: "docs/8.NAMING-CONVENTIONS.md",
    notFound: "commentaire de app/(ui)/(views)/(db)/layout.tsx",
    theme: "docs/9.CONFORMITE.md (« Thèmes » : un token existe dans les trois thèmes)",
    css: "docs/12.STYLES.md",
};

/** Sous-dossiers permis dans app/domains/<domaine>/. */
const DOMAIN_SUBFOLDERS = new Set([
    "entities", "dto", "mappers", "repositories", "gateways", "use-cases", "filters",
    // Hors doc d'origine, admis : constantes métier partagées et données de référence.
    "constants", "references",
]);

const isTest = (name: string) => /\.test(-helpers)?\.tsx?$/.test(name);
const rel = (p: string) => path.relative(ROOT, p).split(path.sep).join("/");
const dirs = (p: string) => fs.readdirSync(p, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
const files = (p: string) => fs.readdirSync(p, { withFileTypes: true }).filter((e) => e.isFile()).map((e) => e.name);
const read = (p: string) => fs.readFileSync(p, "utf8");

// ── Component library ────────────────────────────────────────────────────────

/** Chaque composant d'atoms/molecules/organisms a sa démo, son entrée au catalogue et son aperçu. */
export function checkComponentLibrary(): Violation[] {
    const out: Violation[] = [];
    const index = read(path.join(LIB, "page.tsx"));
    const indexed = new Set([...index.matchAll(/['"]\/component-library\/([\w/-]+)['"]/g)].map((m) => m[1] ?? ""));
    const previews = read(path.join(LIB, "_catalogue", "component-previews.tsx"));

    for (const level of ["atoms", "molecules", "organisms"]) {
        const levelDir = path.join(LIB, level);
        if (!fs.existsSync(levelDir)) continue;
        for (const name of dirs(levelDir)) {
            if (name.startsWith("_")) continue;
            const dir = path.join(levelDir, name);
            const entries = files(dir);
            const fail = (rule: RuleId, message: string) => out.push({ rule, file: rel(dir), message, doc: DOC.lib });
            if (!entries.includes("page.tsx")) fail("LIB-01", "page.tsx de démo manquant.");
            if (!entries.some((f) => /constants.*\.tsx?$/.test(f) && !isTest(f))) {
                fail("LIB-02", "fichier *.constants.tsx manquant (données de la démo).");
            }
            if (!indexed.has(`${level}/${name}`)) {
                fail("LIB-03", `pas d'entrée dans component-library/page.tsx (path: '/component-library/${level}/${name}').`);
            }
        }
    }
    for (const entry of indexed) {
        if (!fs.existsSync(path.join(LIB, entry, "page.tsx"))) {
            out.push({
                rule: "LIB-04",
                file: rel(path.join(LIB, "page.tsx")),
                message: `l'entrée '/component-library/${entry}' ne mène à aucune page de démo.`,
                doc: DOC.lib,
            });
        }
        if (!previews.includes(`'/component-library/${entry}'`)) {
            out.push({
                rule: "LIB-07",
                file: rel(path.join(LIB, "_catalogue", "component-previews.tsx")),
                message: `l'entrée '/component-library/${entry}' n'a pas d'aperçu au survol dans COMPONENT_PREVIEWS.`,
                doc: DOC.lib,
            });
        }
    }
    return out;
}

// ── Domaines ─────────────────────────────────────────────────────────────────

const domainDirs = () => dirs(path.join(APP, "domains")).map((d) => path.join(APP, "domains", d));

/** Un domaine ne contient que des sous-dossiers connus, sur un seul niveau. */
export function checkDomainLayout(): Violation[] {
    const out: Violation[] = [];
    for (const domain of domainDirs()) {
        for (const sub of dirs(domain)) {
            const dir = path.join(domain, sub);
            if (!DOMAIN_SUBFOLDERS.has(sub)) {
                out.push({
                    rule: "ARCH-11",
                    file: rel(dir),
                    message: `sous-dossier inconnu. Permis : ${[...DOMAIN_SUBFOLDERS].join(", ")}.`,
                    doc: DOC.archi,
                });
            }
            for (const nested of dirs(dir)) {
                out.push({
                    rule: "ARCH-12",
                    file: rel(path.join(dir, nested)),
                    message: "un domaine n'a qu'un niveau de sous-dossiers.",
                    doc: DOC.archi,
                });
            }
        }
    }
    return out;
}

/** Un port (repositories/, gateways/) exporte une interface du nom de son fichier. */
export function checkPorts(): Violation[] {
    const out: Violation[] = [];
    for (const domain of domainDirs()) {
        for (const kind of ["repositories", "gateways"]) {
            const dir = path.join(domain, kind);
            if (!fs.existsSync(dir)) continue;
            for (const file of files(dir).filter((f) => f.endsWith(".ts") && !isTest(f))) {
                const name = file.replace(/\.ts$/, "");
                if (!new RegExp(`export\\s+(interface|type)\\s+${name}\\b`).test(read(path.join(dir, file)))) {
                    out.push({
                        rule: "NOM-04",
                        file: rel(path.join(dir, file)),
                        message: `le fichier doit exporter \`interface ${name}\` (le port porte le nom de son fichier).`,
                        doc: DOC.naming,
                    });
                }
            }
        }
    }
    return out;
}

/** Un fichier de use-cases/ exporte au moins une fonction suffixée `UseCase`. */
export function checkUseCases(): Violation[] {
    const out: Violation[] = [];
    for (const domain of domainDirs()) {
        const dir = path.join(domain, "use-cases");
        if (!fs.existsSync(dir)) continue;
        for (const file of files(dir).filter((f) => f.endsWith(".ts") && !isTest(f))) {
            const src = read(path.join(dir, file));
            if (!/export\s+(async\s+)?(function|const)\s+\w+UseCase\b/.test(src)) {
                out.push({
                    rule: "NOM-05",
                    file: rel(path.join(dir, file)),
                    message: "aucune fonction exportée ne se termine par `UseCase` (ex. `getGroupesAgeUseCase`).",
                    doc: DOC.naming,
                });
            }
        }
    }
    return out;
}

// ── Thèmes et styles ─────────────────────────────────────────────────────────

/** Tous les fichiers sous un dossier dont le nom finit par l'une des extensions. */
function sources(dir: string, extensions: RegExp): SourceFile[] {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const p = path.join(dir, entry.name);
        if (entry.isDirectory()) return entry.name === "generated" ? [] : sources(p, extensions);
        return extensions.test(entry.name) ? [{ file: rel(p), content: read(p) }] : [];
    });
}

/** Règles THEME-02, THEME-03 et CSS-xx : voir style-conventions.ts. */
export function checkStyleSheets(): Violation[] {
    return checkStyles(sources(APP, /\.css$/), sources(APP, /\.tsx?$/)).map((v) => ({
        ...v,
        doc: v.rule.startsWith("THEME") ? DOC.theme : DOC.css,
    }));
}

// ── Pages ────────────────────────────────────────────────────────────────────

/**
 * Pas de loading.tsx sous (db) : il démarre le streaming avant que la fiche
 * appelle notFound(), et /deputes/<inconnu> répondrait 200 au lieu de 404.
 */
export function checkNoLoadingInDb(): Violation[] {
    const out: Violation[] = [];
    const walk = (dir: string) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const p = path.join(dir, entry.name);
            if (entry.isDirectory()) walk(p);
            else if (entry.name === "loading.tsx") {
                out.push({
                    rule: "PERF-02",
                    file: rel(p),
                    message: "pas de loading.tsx sous (db) : le streaming démarre avant notFound(), une fiche inconnue répondrait 200 au lieu de 404.",
                    doc: DOC.notFound,
                });
            }
        }
    };
    const db = path.join(APP, "(ui)", "(views)", "(db)");
    if (fs.existsSync(db)) walk(db);
    return out;
}

// ── Exécution ────────────────────────────────────────────────────────────────

const CHECKS = [
    checkComponentLibrary,
    checkDomainLayout,
    checkPorts,
    checkUseCases,
    checkStyleSheets,
    checkNoLoadingInDb,
];

const label = (rule: RuleId) => `${rule} · ${RULE_THEMES[rule.split("-")[0] as keyof typeof RULE_THEMES]}`;

function main() {
    const violations = CHECKS.flatMap((check) => check());
    if (violations.length === 0) {
        console.log(`Conventions : ${CHECKS.length} contrôles, aucune violation.`);
        return;
    }
    for (const v of violations) console.error(`✖ [${label(v.rule)}] ${v.file} : ${v.message}\n    → ${v.doc}`);
    console.error(`\n${violations.length} violation(s) des conventions. Voir docs/9.CONFORMITE.md.`);
    process.exitCode = 1;
}

main();
