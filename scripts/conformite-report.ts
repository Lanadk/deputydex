/**
 * Rapport de conformité : toutes les règles de app/9.CONFORMITE.md, une ligne
 * par règle, avec son résultat, même quand tout passe.
 *
 * La liste des règles est lue dans les tableaux de app/9.CONFORMITE.md (la
 * source de vérité) ; le résultat de chacune vient des sorties des trois
 * contrôles, où chaque message commence par l'identifiant de sa règle.
 *
 * Usage (job `lint` de la CI, ou en local après les trois contrôles) :
 *   tsx scripts/conformite-report.ts eslint.log typecheck.log conventions.log
 * Les issues des étapes (success / failure / skipped) se passent par les
 * variables ESLINT, TYPECHECK, CONVENTIONS ; absentes, elles valent success.
 * Le rapport, en Markdown, sort sur stdout.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

type Tool = "eslint" | "typecheck" | "conventions";

interface Rule {
    id: string;
    text: string;
    where: string;
    tool: Tool;
    /** Nom de la règle ESLint quand le message ne porte pas l'identifiant (TS-01, TS-02). */
    eslintRule?: string;
}

interface Theme {
    title: string;
    rules: Rule[];
}

interface EslintProblem {
    severity: "error" | "warning";
    message: string;
    ruleName: string;
}

const ROOT = process.cwd(); // lancé depuis la racine du repo (npm run)
const DOC = "app/9.CONFORMITE.md";

const [eslintLog = "eslint.log", typecheckLog = "typecheck.log", conventionsLog = "conventions.log"] =
    process.argv.slice(2);

const outcome = (name: string): string => process.env[name] ?? "success";
const OUTCOMES: Record<Tool, string> = {
    eslint: outcome("ESLINT"),
    typecheck: outcome("TYPECHECK"),
    conventions: outcome("CONVENTIONS"),
};
const TOOL_LABELS: Record<Tool, string> = {
    eslint: "ESLint",
    typecheck: "Typecheck (tsc)",
    conventions: "Conventions (script)",
};

const read = (path: string): string => (existsSync(path) ? readFileSync(path, "utf8") : "");

/** Les tableaux « ID | Règle | Où | Outil » de 9.CONFORMITE.md, par thème. */
function parseRules(doc: string): Theme[] {
    const themes: Theme[] = [];
    let current: Theme | undefined;
    for (const line of doc.split(/\r?\n/)) {
        const heading = /^## (.+)$/.exec(line);
        if (heading?.[1]) {
            current = { title: heading[1].replace(/\s+—.*$/, ""), rules: [] };
            themes.push(current);
            continue;
        }
        const row = /^\| ([A-Z]+-\d+) \| (.+?) \| (.+?) \| (.+?) \|$/.exec(line);
        if (!row || !current) continue;
        const [, id = "", text = "", where = "", outil = ""] = row;
        const eslintRule = /`(@typescript-eslint\/[\w-]+)`/.exec(outil)?.[1];
        const tool: Tool = outil.startsWith("lint") ? "eslint" : outil.includes("tsc") ? "typecheck" : "conventions";
        current.rules.push({
            id,
            text,
            where,
            tool,
            eslintRule: id.startsWith("TS-") ? eslintRule : undefined,
        });
    }
    return themes.filter((t) => t.rules.length > 0);
}

/** Les problèmes de la sortie « stylish » d'ESLint : `  12:5  error  message  règle`. */
function parseEslint(log: string): EslintProblem[] {
    const problems: EslintProblem[] = [];
    for (const line of log.split(/\r?\n/)) {
        const m = /^\s+\d+:\d+\s+(error|warning)\s+(.*?)(?:\s{2,}([@\w/-]+))?\s*$/.exec(line);
        if (!m) continue;
        // Sans nom de règle : directive eslint-disable inutile, erreur d'analyse du fichier…
        const ruleName = m[3] ?? (/eslint-disable/.test(m[2] ?? "") ? "directive eslint-disable inutile" : "autre (sans nom de règle)");
        problems.push({ severity: m[1] as EslintProblem["severity"], message: m[2] ?? "", ruleName });
    }
    return problems;
}

const idOf = (message: string): string | undefined => /\[([A-Z]+-\d+) ·/.exec(message)?.[1];

const doc = read(join(ROOT, DOC));
const themes = parseRules(doc);
const eslint = parseEslint(read(eslintLog));
const conventions = read(conventionsLog)
    .split(/\r?\n/)
    .filter((l) => l.startsWith("✖ ["))
    .map(idOf);
const tsErrors = (read(typecheckLog).match(/error TS\d+/g) ?? []).length;

const knownRuleNames = new Set(themes.flatMap((t) => t.rules.map((r) => r.eslintRule).filter(Boolean)));

interface Count {
    errors: number;
    warnings: number;
}

function countFor(rule: Rule): Count {
    if (rule.tool === "typecheck") return { errors: tsErrors, warnings: 0 };
    if (rule.tool === "conventions") return { errors: conventions.filter((id) => id === rule.id).length, warnings: 0 };
    const mine = eslint.filter((p) =>
        rule.eslintRule ? p.ruleName === rule.eslintRule : idOf(p.message) === rule.id,
    );
    return {
        errors: mine.filter((p) => p.severity === "error").length,
        warnings: mine.filter((p) => p.severity === "warning").length,
    };
}

/** Un contrôle en échec sans aucune violation identifiée a planté : ses règles ne sont pas vérifiées. */
function crashed(tool: Tool, counted: number): boolean {
    return OUTCOMES[tool] !== "success" && counted === 0;
}

function status(c: Count, rule: Rule, toolCrashed: boolean): string {
    if (OUTCOMES[rule.tool] === "skipped") return "⏭️ non lancé";
    if (c.errors > 0) return `❌ ${c.errors} erreur(s)`;
    if (toolCrashed) return "⚠️ non vérifié";
    if (c.warnings > 0) return `⚠️ ${c.warnings} warning(s)`;
    return "✅";
}

const counts = new Map(themes.flatMap((t) => t.rules.map((r) => [r.id, countFor(r)] as const)));
const total = (tool: Tool) =>
    themes
        .flatMap((t) => t.rules)
        .filter((r) => r.tool === tool)
        .reduce((n, r) => n + (counts.get(r.id)?.errors ?? 0), 0);

// Problèmes ESLint hors des règles numérotées : presets Next / TypeScript / React.
const presets = new Map<string, Count>();
for (const p of eslint) {
    if (idOf(p.message) || knownRuleNames.has(p.ruleName)) continue;
    const c = presets.get(p.ruleName) ?? { errors: 0, warnings: 0 };
    if (p.severity === "error") c.errors++;
    else c.warnings++;
    presets.set(p.ruleName, c);
}
const presetErrors = [...presets.values()].reduce((n, c) => n + c.errors, 0);
const crashedTools = new Set(
    (Object.keys(OUTCOMES) as Tool[]).filter((tool) =>
        crashed(tool, total(tool) + (tool === "eslint" ? presetErrors : 0)),
    ),
);

const out: string[] = [];
const icon = (o: string) => (o === "success" ? "✅ OK" : o === "skipped" ? "⏭️ Non lancé" : "❌ Échec");
const allRules = themes.flatMap((t) => t.rules);
const failing = allRules.filter((r) => (counts.get(r.id)?.errors ?? 0) > 0).length;

out.push("## Conformité aux conventions", "");
out.push(
    failing === 0 && presetErrors === 0 && crashedTools.size === 0
        ? `**${allRules.length} règles vérifiées, toutes respectées.**`
        : `**${allRules.length} règles vérifiées : ${failing} en écart${presetErrors ? `, plus ${presetErrors} erreur(s) des presets` : ""}.**`,
    "",
);
out.push("| Contrôle | Résultat |", "|---|---|");
for (const tool of Object.keys(OUTCOMES) as Tool[]) {
    const note = crashedTools.has(tool) ? " — a échoué sans violation identifiée : voir sa sortie" : "";
    out.push(`| ${TOOL_LABELS[tool]} | ${icon(OUTCOMES[tool])}${note} |`);
}
out.push("");

for (const theme of themes) {
    const bad = theme.rules.filter((r) => (counts.get(r.id)?.errors ?? 0) > 0).length;
    out.push(`### ${theme.title} — ${bad === 0 ? "✅" : `❌ ${bad}/${theme.rules.length}`}`, "");
    out.push("| ID | Règle | Où | Vérifié par | Résultat |", "|---|---|---|---|---|");
    for (const r of theme.rules) {
        const c = counts.get(r.id) ?? { errors: 0, warnings: 0 };
        out.push(`| ${r.id} | ${r.text} | ${r.where} | ${TOOL_LABELS[r.tool]} | ${status(c, r, crashedTools.has(r.tool))} |`);
    }
    out.push("");
}

out.push("### Règles des presets (Next, React, TypeScript)", "");
if (presets.size === 0) {
    out.push(OUTCOMES.eslint === "skipped" ? "⏭️ ESLint non lancé." : "✅ Aucun écart.", "");
} else {
    out.push("| Règle | Résultat |", "|---|---|");
    for (const [name, c] of [...presets].sort((a, b) => b[1].errors - a[1].errors || a[0].localeCompare(b[0]))) {
        const parts = [c.errors && `❌ ${c.errors} erreur(s)`, c.warnings && `⚠️ ${c.warnings} warning(s)`].filter(Boolean);
        out.push(`| \`${name}\` | ${parts.join(", ")} |`);
    }
    out.push("");
}

out.push(`Détail de chaque règle : \`${DOC}\`, à la ligne de son identifiant. En local : \`npm run conformite\`.`, "");

process.stdout.write(out.join("\n") + "\n");
