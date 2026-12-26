/**
 * Règles sur les feuilles de style (docs/12.STYLES.md), appliquées par
 * check-conventions.ts. Les fonctions ne lisent pas le disque : elles reçoivent
 * les fichiers, chemins relatifs à la racine du dépôt, séparés par « / ».
 */
import path from "node:path";

export type SourceFile = { file: string; content: string };
export type StyleViolation = { rule: `THEME-${string}` | `CSS-${string}`; file: string; message: string };

const GLOBALS = "app/globals.css";
const THEME_DIR = "app/(ui)/theme/";
const LIB_DEFAULTS = "app/(ui)/component-library/_core/styles/defaults.css";
export const MAX_CSS_LINES = 350;

// Les listes d'exceptions ne s'élargissent pas : du nouveau CSS se conforme à la règle.

/** Règles hors @layer : elles passent devant les utilitaires Tailwind. */
const UNLAYERED_ALLOWED = [
    "app/(ui)/components/debats/",
    // Doit passer devant les transitions injectées sans couche par les graphiques.
    "app/(ui)/theme/theme-switching.css",
];

/** Couleur nommée écrite avant la règle. */
const LITERAL_COLOR_ALLOWED = ["app/(ui)/component-library/molecules/bento/bento-lib.css"];

/** Composants qui lisent la palette (--p1-*, --p2-*) au lieu d'un token. */
const PALETTE_ALLOWED = [
    "app/(ui)/components/arena/arena-badge-case-lib.css",
    "app/(ui)/components/arena/arena-badge-lib.css",
    "app/(ui)/components/arena/arena-frame-lib.css",
    "app/(ui)/components/fiche/fiche-arena-roof.css",
    "app/(ui)/components/fiche/fiche-sticky-header.css",
    "app/(ui)/components/hemicycle/hemicycle-coalition.css",
    "app/(ui)/components/home/home-arene.css",
    "app/(ui)/components/home/home-responsive.css",
    "app/(ui)/components/score/score-card.css",
];

/** Seuls ces fichiers de code chargent une feuille de style : la racine et son écran d'erreur. */
const CSS_IMPORTERS = ["app/layout.tsx", "app/global-error.tsx"];

const stripComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");
const isTheme = (file: string) => file.startsWith(THEME_DIR);
const matches = (file: string, list: string[]) => list.some((entry) => file === entry || (entry.endsWith("/") && file.startsWith(entry)));

/** Sélecteurs et at-rules de premier niveau d'une feuille. */
export function topLevelStatements(css: string): string[] {
    const out: string[] = [];
    let depth = 0;
    let current = "";
    for (const char of stripComments(css)) {
        if (depth === 0 && (char === "{" || char === ";")) {
            if (current.trim()) out.push(current.trim());
            current = "";
        }
        if (char === "{") depth++;
        else if (char === "}") depth--;
        else if (depth === 0 && char !== ";") current += char;
    }
    return out;
}

// ── Thèmes ───────────────────────────────────────────────────────────────────

const THEMES = [":root", ":root.dark", ":root.accessible"] as const;
type Theme = (typeof THEMES)[number];

/** Token de mise en page déclaré dans la base de globals.css ; les autres communs sont dans theme/tokens/. */
const THEME_INDEPENDENT_TOKENS = new Set(["--barre-mobile-hauteur"]);

/** Tokens déclarés par chaque bloc de thème (un thème peut avoir plusieurs blocs et fichiers). */
export function themeTokens(css: string): Record<Theme, Set<string>> {
    const tokens = Object.fromEntries(THEMES.map((t) => [t, new Set<string>()])) as Record<Theme, Set<string>>;
    const opening = /(^|\n)\s*(:root(?:\.dark|\.accessible)?)\s*\{/g;
    const source = stripComments(css);
    let match: RegExpExecArray | null;
    while ((match = opening.exec(source))) {
        let i = opening.lastIndex;
        let depth = 1;
        while (depth > 0 && i < source.length) {
            if (source[i] === "{") depth++;
            else if (source[i] === "}") depth--;
            i++;
        }
        const body = source.slice(opening.lastIndex, i - 1);
        for (const m of body.matchAll(/(--[\w-]+)\s*:/g)) if (m[1]) tokens[match[2] as Theme].add(m[1]);
    }
    return tokens;
}

/**
 * THEME-02 : un token de thème est défini dans les trois thèmes. Ceux de
 * theme/tokens/ sont communs : un thème ne redéfinit que ceux qui changent chez lui.
 */
export function checkThemeTokens(css: SourceFile[]): StyleViolation[] {
    const tokensDir = `${THEME_DIR}tokens/`;
    const join = (files: SourceFile[]) => files.map((f) => f.content).join("\n");
    const shared = themeTokens(join(css.filter((f) => f.file.startsWith(tokensDir))))[":root"];
    const tokens = themeTokens(join(css.filter((f) => f.file === GLOBALS || (isTheme(f.file) && !f.file.startsWith(tokensDir)))));
    const out: StyleViolation[] = [];
    for (const token of new Set(THEMES.flatMap((t) => [...tokens[t]]))) {
        if (shared.has(token) || THEMES.every((t) => tokens[t].has(token))) continue;
        // --lana-* : renvoi vers un token des thèmes, résolu dans chacun d'eux.
        if ((THEME_INDEPENDENT_TOKENS.has(token) || token.startsWith("--lana-")) && tokens[":root"].has(token)) continue;
        const missing = THEMES.filter((t) => !tokens[t].has(token));
        out.push({ rule: "THEME-02", file: THEME_DIR, message: `${token} manque dans ${missing.join(", ")}.` });
    }
    return out;
}

/** THEME-03 : un fichier de theme/themes/<nom>/ ne contient que le sélecteur de son thème. */
export function checkThemeSelectors(css: SourceFile[]): StyleViolation[] {
    const selectors: Record<string, Theme> = { light: ":root", dark: ":root.dark", accessible: ":root.accessible" };
    return css.flatMap(({ file, content }) => {
        const name = file.startsWith(`${THEME_DIR}themes/`) ? file.split("/").at(-2) : undefined;
        const expected = name ? selectors[name] : undefined;
        if (!expected) return [];
        return topLevelStatements(content)
            .filter((statement) => statement !== expected)
            .map((statement) => ({
                rule: "THEME-03" as const,
                file,
                message: `\`${statement}\` n'a rien à faire ici : ce fichier ne contient que des blocs \`${expected}\`.`,
            }));
    });
}

// ── Organisation des feuilles ────────────────────────────────────────────────

/** CSS-01 : un fichier que personne n'importe ne s'applique pas, sans aucune erreur au build. */
export function checkCssImported(css: SourceFile[]): StyleViolation[] {
    const imported = new Set(
        css.flatMap(({ file, content }) =>
            [...stripComments(content).matchAll(/@import\s+["'](\.[^"']+\.css)["']/g)].map((m) => path.posix.join(path.posix.dirname(file), m[1] ?? "")),
        ),
    );
    return css
        .filter(({ file }) => file !== GLOBALS && !imported.has(file))
        .map(({ file }) => ({
            rule: "CSS-01",
            file,
            message: "fichier importé nulle part : l'ajouter à theme/index.css, styles/index.css ou lana-ui.css.",
        }));
}

/** CSS-02 : globals.css ne contient que des imports, des plugins et la base. */
export function checkGlobals(css: SourceFile[]): StyleViolation[] {
    return css
        .filter(({ file }) => file === GLOBALS)
        .flatMap(({ file, content }) =>
            topLevelStatements(content)
                .filter((s) => !/^@(import|plugin)\b/.test(s) && s !== "@layer base")
                .map((s) => ({
                    rule: "CSS-02" as const,
                    file,
                    message: `\`${s}\` : ce style va dans le .css de son composant, ou dans theme/ pour un token.`,
                })),
        );
}

/** CSS-03 : les règles d'un composant sont dans @layer, pour que les utilitaires Tailwind les corrigent. */
export function checkLayers(css: SourceFile[]): StyleViolation[] {
    return css
        .filter(({ file }) => !isTheme(file) && file !== GLOBALS && !matches(file, UNLAYERED_ALLOWED))
        .flatMap(({ file, content }) => {
            const loose = topLevelStatements(content).find((s) => !/^@(import|layer|keyframes|utility|theme|custom-variant)\b/.test(s));
            return loose ? [{ rule: "CSS-03" as const, file, message: `\`${loose}\` est hors couche : l'envelopper dans \`@layer components { … }\`.` }] : [];
        });
}

/** Couleurs écrites en dur dans les valeurs ; le noir et le blanc translucides (ombres, reflets) sont permis. */
export function literalColors(css: string): string[] {
    const values = [...stripComments(css).matchAll(/:([^;{}]+)(?=[;}])/g)].map((m) => m[1] ?? "");
    return values.flatMap((value) => [
        ...(value.match(/#[0-9a-fA-F]{3,8}\b|(?<![\w-])(?:white|black|red|blue|green|gr[ae]y|yellow|orange)(?![\w-])/g) ?? []),
        ...(value.match(/\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\([^)]*\)/g) ?? [])
            .filter((color) => !/^rgba?\(\s*(?:0[\s,]+0[\s,]+0|255[\s,]+255[\s,]+255)\s*[,/]/.test(color)),
    ]);
}

/** CSS-04 : une couleur vient d'un token, seul theme/ en écrit. */
export function checkLiteralColors(css: SourceFile[]): StyleViolation[] {
    return css
        .filter(({ file }) => !isTheme(file) && file !== LIB_DEFAULTS && !matches(file, LITERAL_COLOR_ALLOWED))
        .flatMap(({ file, content }) =>
            literalColors(content).map((color) => ({
                rule: "CSS-04" as const,
                file,
                message: `couleur en dur \`${color}\` : utiliser un token (\`var(--…)\`, au besoin avec \`color-mix\`).`,
            })),
        );
}

/** CSS-05 : un composant lit un token, pas la palette, sinon les thèmes ne le corrigent pas. */
export function checkPaletteUse(css: SourceFile[]): StyleViolation[] {
    return css
        .filter(({ file }) => !isTheme(file) && !matches(file, PALETTE_ALLOWED))
        .filter(({ content }) => /var\(\s*--p[12]-/.test(stripComments(content)))
        .map(({ file }) => ({
            rule: "CSS-05",
            file,
            message: "lit la palette (--p1-*, --p2-*) : utiliser un token de theme/, ou en créer un dans les trois thèmes.",
        }));
}

/** CSS-06 : un fichier par composant reste lisible. */
export function checkCssSize(css: SourceFile[]): StyleViolation[] {
    return css
        .map(({ file, content }) => ({ file, lines: content.trimEnd().split("\n").length }))
        .filter(({ lines }) => lines > MAX_CSS_LINES)
        .map(({ file, lines }) => ({
            rule: "CSS-06",
            file,
            message: `${lines} lignes (${MAX_CSS_LINES} au plus) : découper par élément ou par état.`,
        }));
}

/** CSS-07 : l'ordre des feuilles se lit dans les manifestes, pas dans les imports des composants. */
export function checkCssImportsInCode(code: SourceFile[]): StyleViolation[] {
    return code
        .filter(({ file, content }) => !CSS_IMPORTERS.includes(file) && /^\s*import\s+(?:[^'"\n]*from\s+)?["'][^"']+\.css["']/m.test(content))
        .map(({ file }) => ({
            rule: "CSS-07",
            file,
            message: "import d'un .css dans le code : l'importer depuis styles/index.css ou lana-ui.css.",
        }));
}

export function checkStyles(css: SourceFile[], code: SourceFile[]): StyleViolation[] {
    const onCss = [checkThemeTokens, checkThemeSelectors, checkCssImported, checkGlobals, checkLayers, checkLiteralColors, checkPaletteUse, checkCssSize];
    return [...onCss.flatMap((check) => check(css)), ...checkCssImportsInCode(code)];
}
