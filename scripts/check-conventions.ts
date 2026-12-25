/**
 * Contrôle de conformité aux conventions du projet (job CI `lint`).
 *
 * Complète ESLint pour ce qu'une règle de lint ne voit pas, faute de regarder
 * plusieurs fichiers à la fois : structure des dossiers, catalogue de la
 * component library, tokens CSS par thème. Chaque règle renvoie au document de
 * app/ qui la définit ; la liste complète est dans app/9.CONFORMITE.md.
 *
 * Usage : npm run check:conventions   (code de sortie 1 si une règle échoue)
 */
import fs from "node:fs";
import path from "node:path";

/**
 * Identifiant de règle, partagé avec eslint.config.mjs et app/9.CONFORMITE.md :
 * un échec en CI donne le thème et la règle à lire.
 */
const RULE_THEMES = {
    ARCH: "Architecture",
    NOM: "Nommage",
    LIB: "Component library",
    THEME: "Thèmes",
    PERF: "Performance et pages",
} as const;
type RuleId = `${keyof typeof RULE_THEMES}-${string}`;

type Violation = { rule: RuleId; file: string; message: string; doc: string };

const ROOT = process.cwd(); // lancé depuis la racine du repo (npm run)
const APP = path.join(ROOT, "app");
const LIB = path.join(APP, "(ui)", "component-library");

const DOC = {
    archi: "app/1.CLEAN-ARCHI_server_side.md",
    lib: "app/3.COMPONENT-LIBRARY_client_side.md",
    naming: "app/8.NAMING-CONVENTIONS.md",
    notFound: "commentaire de app/(ui)/(views)/(db)/layout.tsx",
    theme: "app/9.CONFORMITE.md (« Thèmes » : un token existe dans les trois thèmes)",
    css: "app/12.STYLES.md",
};

/** Sous-dossiers permis dans app/domains/<domaine>/. */
const DOMAIN_SUBFOLDERS = new Set([
    "entities", "dto", "mappers", "repositories", "gateways", "use-cases", "filters",
    // Hors doc d'origine, admis : constantes métier partagées et données de référence.
    "constants", "references",
]);

/** Token de mise en page déclaré dans la base de globals.css ; les autres communs sont dans theme/tokens/. */
const THEME_INDEPENDENT_TOKENS = new Set(["--barre-mobile-hauteur"]);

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

// ── Thèmes ───────────────────────────────────────────────────────────────────

const THEMES = [":root", ":root.dark", ":root.accessible"] as const;

const THEME_DIR = path.join(APP, "(ui)", "theme");

/** Tous les fichiers .css sous un dossier. */
function cssFiles(dir: string): string[] {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const p = path.join(dir, entry.name);
        if (entry.isDirectory()) return cssFiles(p);
        return entry.name.endsWith(".css") ? [p] : [];
    });
}

/** Tokens déclarés par chaque bloc de thème (un thème peut avoir plusieurs blocs et fichiers). */
export function themeTokens(css: string): Record<(typeof THEMES)[number], Set<string>> {
    const tokens = Object.fromEntries(THEMES.map((t) => [t, new Set<string>()])) as Record<(typeof THEMES)[number], Set<string>>;
    const opening = /(^|\n)\s*(:root(?:\.dark|\.accessible)?)\s*\{/g;
    let match: RegExpExecArray | null;
    while ((match = opening.exec(css))) {
        let i = opening.lastIndex;
        let depth = 1;
        while (depth > 0 && i < css.length) {
            if (css[i] === "{") depth++;
            else if (css[i] === "}") depth--;
            i++;
        }
        const body = css.slice(opening.lastIndex, i - 1);
        const theme = match[2] as (typeof THEMES)[number];
        for (const m of body.matchAll(/(--[\w-]+)\s*:/g)) if (m[1]) tokens[theme].add(m[1]);
    }
    return tokens;
}

/**
 * Un token de couleur est défini dans les trois thèmes (clair, sombre, accessible).
 * Ceux de theme/tokens/ (palette, alias, dimensions) sont communs : déclarés une
 * fois, un thème ne redéfinit que ceux qui changent chez lui.
 */
export function checkThemeTokens(): Violation[] {
    const tokensDir = path.join(THEME_DIR, "tokens") + path.sep;
    const themeFiles = cssFiles(THEME_DIR);
    const shared = themeTokens(themeFiles.filter((f) => f.startsWith(tokensDir)).map(read).join("\n"))[":root"];
    const tokens = themeTokens(
        [path.join(APP, "globals.css"), ...themeFiles.filter((f) => !f.startsWith(tokensDir))].map(read).join("\n"),
    );
    const all = new Set(THEMES.flatMap((t) => [...tokens[t]]));
    const out: Violation[] = [];
    for (const token of all) {
        if (shared.has(token) || THEMES.every((t) => tokens[t].has(token))) continue;
        if (THEME_INDEPENDENT_TOKENS.has(token) && tokens[":root"].has(token)) continue;
        // --lana-* : renvoi vers un token des thèmes, résolu dans chacun d'eux.
        if (token.startsWith("--lana-") && tokens[":root"].has(token)) continue;
        const missing = THEMES.filter((t) => !tokens[t].has(token));
        out.push({
            rule: "THEME-02",
            file: rel(THEME_DIR),
            message: `${token} manque dans ${missing.join(", ")}.`,
            doc: DOC.theme,
        });
    }
    return out;
}

/** Un fichier CSS que personne n'importe ne s'applique pas, sans aucune erreur au build. */
export function checkCssImported(): Violation[] {
    const all = cssFiles(APP);
    const imported = new Set(
        all.flatMap((file) =>
            [...read(file).matchAll(/@import\s+["'](\.[^"']+\.css)["']/g)].map((m) => path.resolve(path.dirname(file), m[1] ?? "")),
        ),
    );
    return all
        .filter((file) => file !== path.join(APP, "globals.css") && !imported.has(file))
        .map((file) => ({
            rule: "THEME-03" as const,
            file: rel(file),
            message: "fichier CSS importé nulle part : l'ajouter à theme/index.css, styles/index.css ou lana-ui.css.",
            doc: DOC.css,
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
    checkThemeTokens,
    checkCssImported,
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
    console.error(`\n${violations.length} violation(s) des conventions. Voir app/9.CONFORMITE.md.`);
    process.exitCode = 1;
}

main();
