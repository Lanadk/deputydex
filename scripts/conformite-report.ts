/**
 * Rapport de conformité : toutes les règles de docs/9.CONFORMITE.md, une ligne
 * par règle, avec son résultat, même quand tout passe.
 *
 * La liste des règles est lue dans les tableaux de docs/9.CONFORMITE.md (la
 * source de vérité) ; le résultat de chacune vient des sorties des trois
 * contrôles, où chaque message commence par l'identifiant de sa règle.
 *
 * Usage (job `lint` de la CI, ou en local après les trois contrôles) :
 *   tsx scripts/conformite-report.ts eslint.log typecheck.log conventions.log [--html site/index.html]
 * Les issues des étapes (success / failure / skipped) se passent par les
 * variables ESLINT, TYPECHECK, CONVENTIONS ; absentes, elles valent success.
 * Le rapport Markdown (Summary du run) sort sur stdout ; avec --html, une page
 * autonome est aussi écrite (publiée sur GitHub Pages par le job `pages`).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

type Tool = "eslint" | "typecheck" | "conventions";
type Outcome = "success" | "failure" | "skipped";

interface Violation {
    file: string;
    line?: string;
    message: string;
    severity: "error" | "warning";
}

interface Rule {
    id: string;
    text: string;
    where: string;
    tool: Tool;
    /** Nom de la règle ESLint quand le message ne porte pas l'identifiant (TS-01, TS-02). */
    eslintRule?: string;
}

interface RuleResult extends Rule {
    violations: Violation[];
    errors: number;
    warnings: number;
    status: "ok" | "error" | "warning" | "unchecked" | "skipped";
}

interface ThemeResult {
    title: string;
    code: string;
    rules: RuleResult[];
    failing: number;
}

interface PresetResult {
    name: string;
    violations: Violation[];
    errors: number;
    warnings: number;
}

interface Report {
    themes: ThemeResult[];
    presets: PresetResult[];
    outcomes: Record<Tool, Outcome>;
    crashed: Set<Tool>;
    total: number;
    failing: number;
    presetErrors: number;
}

interface EslintProblem extends Violation {
    ruleName: string;
}

const ROOT = process.cwd(); // lancé depuis la racine du repo (npm run)
const DOC = "docs/9.CONFORMITE.md";
const TOOL_LABELS: Record<Tool, string> = {
    eslint: "ESLint",
    typecheck: "Typecheck (tsc)",
    conventions: "Conventions (script)",
};
const TOOLS = Object.keys(TOOL_LABELS) as Tool[];

const read = (path: string): string => (existsSync(path) ? readFileSync(path, "utf8") : "");
const lines = (text: string): string[] => text.split(/\r?\n/);
const idOf = (message: string): string | undefined => /\[([A-Z]+-\d+) ·/.exec(message)?.[1];

/** Chemin relatif à la racine du repo, en `/` (les sorties donnent des chemins absolus en CI). */
function relative(path: string): string {
    const norm = path.replaceAll("\\", "/");
    const root = ROOT.replaceAll("\\", "/").replace(/\/?$/, "/");
    return norm.toLowerCase().startsWith(root.toLowerCase()) ? norm.slice(root.length) : norm;
}

// ---------------------------------------------------------------------------
// Lecture
// ---------------------------------------------------------------------------

interface ThemeRules {
    title: string;
    code: string;
    rules: Rule[];
}

/** Les tableaux « ID | Règle | Où | Outil » de docs/9.CONFORMITE.md, par thème. */
function parseRules(doc: string): ThemeRules[] {
    const themes: ThemeRules[] = [];
    let current: ThemeRules | undefined;
    for (const line of lines(doc)) {
        const heading = /^## (.+)$/.exec(line);
        if (heading?.[1]) {
            const title = heading[1].replace(/\s+—.*$/, "");
            current = {
                title: title.replace(/\s*\(`\w+`\)/, ""),
                code: /\(`(\w+)`\)/.exec(title)?.[1] ?? "",
                rules: [],
            };
            themes.push(current);
            continue;
        }
        const row = /^\| ([A-Z]+-\d+) \| (.+?) \| (.+?) \| (.+?) \|$/.exec(line);
        if (!row || !current) continue;
        const [, id = "", text = "", where = "", outil = ""] = row;
        const tool: Tool = outil.startsWith("lint") ? "eslint" : outil.includes("tsc") ? "typecheck" : "conventions";
        const eslintRule = id.startsWith("TS-") ? /`(@typescript-eslint\/[\w-]+)`/.exec(outil)?.[1] : undefined;
        current.rules.push({ id, text, where, tool, eslintRule });
    }
    return themes.filter((t) => t.rules.length > 0);
}

/** Sortie « stylish » d'ESLint : une ligne de fichier, puis `  12:5  error  message  règle`. */
function parseEslint(log: string): EslintProblem[] {
    const problems: EslintProblem[] = [];
    let file = "";
    for (const line of lines(log)) {
        if (/^\S/.test(line) && !line.startsWith("✖")) {
            file = relative(line.trim());
            continue;
        }
        const m = /^\s+(\d+:\d+)\s+(error|warning)\s+(.*?)(?:\s{2,}([@\w/-]+))?\s*$/.exec(line);
        if (!m) continue;
        const message = m[3] ?? "";
        // Sans nom de règle : directive eslint-disable inutile, erreur d'analyse du fichier…
        const ruleName =
            m[4] ?? (/eslint-disable/.test(message) ? "directive eslint-disable inutile" : "autre (sans nom de règle)");
        problems.push({ file, line: m[1], severity: m[2] as Violation["severity"], message, ruleName });
    }
    return problems;
}

/** `✖ [ARCH-11 · Architecture] app/domains/x : message`. */
function parseConventions(log: string): (Violation & { id: string })[] {
    return lines(log).flatMap((line) => {
        const m = /^✖ \[([A-Z]+-\d+) · [^\]]+\] (.*?) : (.*)$/.exec(line);
        return m ? [{ id: m[1] ?? "", file: relative(m[2] ?? ""), message: m[3] ?? "", severity: "error" as const }] : [];
    });
}

/** `app/x.ts(12,5): error TS2322: message`. */
function parseTsc(log: string): Violation[] {
    return lines(log).flatMap((line): Violation[] => {
        const m = /^(.+?)\((\d+),(\d+)\): error (TS\d+: .*)$/.exec(line);
        if (m) return [{ file: relative(m[1] ?? ""), line: `${m[2]}:${m[3]}`, message: m[4] ?? "", severity: "error" }];
        return /error TS\d+/.test(line) ? [{ file: "", message: line.trim(), severity: "error" }] : [];
    });
}

// ---------------------------------------------------------------------------
// Calcul
// ---------------------------------------------------------------------------

function buildReport(logs: Record<Tool, string>, outcomes: Record<Tool, Outcome>): Report {
    const rules = parseRules(read(join(ROOT, DOC)));
    const eslint = parseEslint(read(logs.eslint));
    const conventions = parseConventions(read(logs.conventions));
    const tsc = parseTsc(read(logs.typecheck));
    const knownRuleNames = new Set(rules.flatMap((t) => t.rules.flatMap((r) => (r.eslintRule ? [r.eslintRule] : []))));

    const violationsOf = (rule: Rule): Violation[] => {
        if (rule.tool === "typecheck") return tsc;
        if (rule.tool === "conventions") return conventions.filter((v) => v.id === rule.id);
        return eslint.filter((p) => (rule.eslintRule ? p.ruleName === rule.eslintRule : idOf(p.message) === rule.id));
    };

    // Problèmes ESLint hors des règles numérotées : presets Next / TypeScript / React.
    const presetMap = new Map<string, Violation[]>();
    for (const p of eslint) {
        if (idOf(p.message) || knownRuleNames.has(p.ruleName)) continue;
        presetMap.set(p.ruleName, [...(presetMap.get(p.ruleName) ?? []), p]);
    }
    const presets = [...presetMap]
        .map(([name, violations]) => ({
            name,
            violations,
            errors: violations.filter((v) => v.severity === "error").length,
            warnings: violations.filter((v) => v.severity === "warning").length,
        }))
        .sort((a, b) => b.errors - a.errors || b.warnings - a.warnings || a.name.localeCompare(b.name));
    const presetErrors = presets.reduce((n, p) => n + p.errors, 0);

    const counted = (tool: Tool) =>
        rules
            .flatMap((t) => t.rules)
            .filter((r) => r.tool === tool)
            .reduce((n, r) => n + violationsOf(r).length, 0) + (tool === "eslint" ? presetErrors : 0);
    // Un contrôle en échec sans aucune violation identifiée a planté : ses règles ne sont pas vérifiées.
    const crashed = new Set(TOOLS.filter((tool) => outcomes[tool] === "failure" && counted(tool) === 0));

    const statusOf = (rule: Rule, errors: number, warnings: number): RuleResult["status"] => {
        if (outcomes[rule.tool] === "skipped") return "skipped";
        if (errors > 0) return "error";
        if (crashed.has(rule.tool)) return "unchecked";
        return warnings > 0 ? "warning" : "ok";
    };

    const themes = rules.map((theme) => {
        const results = theme.rules.map((rule): RuleResult => {
            const violations = violationsOf(rule);
            const errors = violations.filter((v) => v.severity === "error").length;
            const warnings = violations.length - errors;
            return { ...rule, violations, errors, warnings, status: statusOf(rule, errors, warnings) };
        });
        return { ...theme, rules: results, failing: results.filter((r) => r.status === "error").length };
    });
    const all = themes.flatMap((t) => t.rules);
    return {
        themes,
        presets,
        outcomes,
        crashed,
        total: all.length,
        failing: all.filter((r) => r.status === "error").length,
        presetErrors,
    };
}

// ---------------------------------------------------------------------------
// Markdown (Summary du run)
// ---------------------------------------------------------------------------

const outcomeIcon = (o: Outcome) => (o === "success" ? "✅ OK" : o === "skipped" ? "⏭️ Non lancé" : "❌ Échec");

function statusLabel(r: { errors: number; warnings: number }, status?: RuleResult["status"]): string {
    if (status === "skipped") return "⏭️ non lancé";
    if (status === "unchecked") return "⚠️ non vérifié";
    const parts = [r.errors && `❌ ${r.errors} erreur(s)`, r.warnings && `⚠️ ${r.warnings} warning(s)`].filter(Boolean);
    return parts.length ? parts.join(", ") : "✅";
}

function headline(report: Report): string {
    if (report.failing === 0 && report.presetErrors === 0 && report.crashed.size === 0)
        return `${report.total} règles vérifiées, toutes respectées.`;
    const presets = report.presetErrors ? `, plus ${report.presetErrors} erreur(s) des presets` : "";
    return `${report.total} règles vérifiées : ${report.failing} en écart${presets}.`;
}

function renderMarkdown(report: Report): string {
    const out: string[] = ["## Conformité aux conventions", "", `**${headline(report)}**`, ""];
    out.push("| Contrôle | Résultat |", "|---|---|");
    for (const tool of TOOLS) {
        const note = report.crashed.has(tool) ? " — a échoué sans violation identifiée : voir sa sortie" : "";
        out.push(`| ${TOOL_LABELS[tool]} | ${outcomeIcon(report.outcomes[tool])}${note} |`);
    }
    out.push("");
    for (const theme of report.themes) {
        const badge = theme.failing === 0 ? "✅" : `❌ ${theme.failing}/${theme.rules.length}`;
        out.push(`### ${theme.title} (\`${theme.code}\`) — ${badge}`, "");
        out.push("| ID | Règle | Où | Vérifié par | Résultat |", "|---|---|---|---|---|");
        for (const r of theme.rules)
            out.push(`| ${r.id} | ${r.text} | ${r.where} | ${TOOL_LABELS[r.tool]} | ${statusLabel(r, r.status)} |`);
        out.push("");
    }
    out.push("### Règles des presets (Next, React, TypeScript)", "");
    if (report.presets.length === 0) {
        out.push(report.outcomes.eslint === "skipped" ? "⏭️ ESLint non lancé." : "✅ Aucun écart.", "");
    } else {
        out.push("| Règle | Résultat |", "|---|---|");
        for (const p of report.presets) out.push(`| \`${p.name}\` | ${statusLabel(p)} |`);
        out.push("");
    }
    out.push(`Détail de chaque règle : \`${DOC}\`, à la ligne de son identifiant. En local : \`npm run conformite\`.`, "");
    return out.join("\n");
}

// ---------------------------------------------------------------------------
// HTML (page GitHub Pages)
// ---------------------------------------------------------------------------

const esc = (s: string) =>
    s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
/** Texte des tableaux de la doc : les `code` restent du code. */
const inline = (s: string) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");

const STATUS_TEXT: Record<RuleResult["status"], string> = {
    ok: "Respectée",
    error: "En écart",
    warning: "Warnings",
    unchecked: "Non vérifiée",
    skipped: "Non lancée",
};

interface GithubContext {
    sha: string;
    ref: string;
    commitUrl?: string;
    runUrl?: string;
    blob: (file: string, line?: string) => string;
}

function githubContext(): GithubContext {
    const server = process.env.GITHUB_SERVER_URL ?? "https://github.com";
    const repo = process.env.GITHUB_REPOSITORY ?? "Deputydex/deputydex-app-web";
    const sha = process.env.GITHUB_SHA ?? "";
    const runId = process.env.GITHUB_RUN_ID;
    return {
        sha,
        ref: process.env.GITHUB_REF_NAME ?? "local",
        commitUrl: sha ? `${server}/${repo}/commit/${sha}` : undefined,
        runUrl: runId ? `${server}/${repo}/actions/runs/${runId}` : undefined,
        blob: (file, line) => `${server}/${repo}/blob/${sha || "main"}/${file}${line ? `#L${line}` : ""}`,
    };
}

const link = (href: string, html: string) => `<a href="${esc(href)}" target="_blank" rel="noopener">${html}</a>`;

function violationsHtml(violations: Violation[], gh: GithubContext): string {
    const shown = violations.slice(0, 200);
    const items = shown
        .map((v) => {
            const where = v.file ? link(gh.blob(v.file, v.line?.split(":")[0]), esc(v.file + (v.line ? `:${v.line}` : ""))) : "";
            return `<li class="v ${v.severity}">${where}<span>${esc(v.message)}</span></li>`;
        })
        .join("");
    const more = violations.length > shown.length ? `<li class="more">… et ${violations.length - shown.length} de plus</li>` : "";
    return `<ul class="violations">${items}${more}</ul>`;
}

function ruleRow(id: string, textHtml: string, status: RuleResult["status"], badge: string, search: string, details: string): string {
    const head = `<span class="id">${id}</span><span class="text">${textHtml}</span><span class="badge ${status}">${badge}</span>`;
    const attrs = `data-status="${status}" data-search="${esc(search.toLowerCase())}"`;
    return details
        ? `<details class="rule" ${attrs}><summary>${head}</summary>${details}</details>`
        : `<div class="rule" ${attrs}><div class="row">${head}</div></div>`;
}

function renderHtml(report: Report): string {
    const gh = githubContext();
    const ok = report.failing === 0 && report.presetErrors === 0 && report.crashed.size === 0;
    const all = report.themes.flatMap((t) => t.rules);
    const respected = all.filter((r) => r.status === "ok" || r.status === "warning").length;
    const presetWarnings = report.presets.reduce((n, p) => n + p.warnings, 0);

    const toolTile = (tool: Tool) => {
        const o = report.outcomes[tool];
        const cls = o === "success" ? "ok" : o === "skipped" ? "skipped" : "error";
        const txt = o === "success" ? "OK" : o === "skipped" ? "Non lancé" : report.crashed.has(tool) ? "Planté" : "Échec";
        return `<div class="tile ${cls}"><span class="k">${TOOL_LABELS[tool]}</span><span class="n">${txt}</span></div>`;
    };
    const presetCls = report.presetErrors ? "error" : presetWarnings ? "warning" : "ok";
    const tiles = [
        `<div class="tile ${ok ? "ok" : "error"}"><span class="k">Règles respectées</span><span class="n">${respected}<small>/${report.total}</small></span></div>`,
        ...TOOLS.map(toolTile),
        `<div class="tile ${presetCls}"><span class="k">Règles des presets</span><span class="n">${report.presetErrors}<small> erreur(s) · ${presetWarnings} warning(s)</small></span></div>`,
    ].join("");

    const chip = (href: string, label: string, failing: number) =>
        `<a href="#${href}" class="chip ${failing ? "error" : "ok"}">${esc(label)} <b>${failing || "✓"}</b></a>`;
    const nav = [...report.themes.map((t) => chip(t.code, t.code, t.failing)), chip("presets", "presets", report.presetErrors)].join("");

    const sections = report.themes
        .map((theme) => {
            const rows = theme.rules
                .map((r) => {
                    const count = r.errors || r.warnings;
                    const text = `${inline(r.text)}<span class="where">${inline(r.where)} · ${TOOL_LABELS[r.tool]}</span>`;
                    const badge = STATUS_TEXT[r.status] + (count ? ` <span class="count">${count}</span>` : "");
                    const search = `${r.id} ${r.text} ${r.where} ${TOOL_LABELS[r.tool]}`;
                    return ruleRow(r.id, text, r.status, badge, search, r.violations.length ? violationsHtml(r.violations, gh) : "");
                })
                .join("");
            const badge = theme.failing
                ? `<span class="badge error">${theme.failing}/${theme.rules.length} en écart</span>`
                : `<span class="badge ok">${theme.rules.length}/${theme.rules.length}</span>`;
            return `<section class="theme" id="${theme.code}"><h2>${esc(theme.title)} <code>${esc(theme.code)}</code> ${badge}</h2>${rows}</section>`;
        })
        .join("");

    const presetRows = report.presets.length
        ? report.presets
              .map((p) => {
                  const status = p.errors ? "error" : "warning";
                  const badge = [p.errors && `${p.errors} erreur(s)`, p.warnings && `${p.warnings} warning(s)`].filter(Boolean).join(" · ");
                  return ruleRow("preset", `<code>${esc(p.name)}</code>`, status, badge, p.name, violationsHtml(p.violations, gh));
              })
              .join("")
        : ruleRow("preset", "Aucun écart aux règles des presets.", "ok", "Respectées", "presets", "");

    const generated = new Date().toISOString();
    const commit = gh.commitUrl ? link(gh.commitUrl, `<code>${esc(gh.sha.slice(0, 7))}</code>`) : "<code>local</code>";
    const run = gh.runUrl ? ` · ${link(gh.runUrl, "run de la CI")}` : "";
    const favicon = ok ? "%2316a34a" : "%23dc2626";

    return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>DeputyDex · Conformité aux conventions</title>
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><circle cx='8' cy='8' r='7' fill='${favicon}'/></svg>">
<style>
:root{--bg:#f6f7f9;--card:#fff;--fg:#16181d;--muted:#5d6472;--line:#e3e6eb;--ok:#15803d;--ok-bg:#e8f6ed;--err:#c42b2b;--err-bg:#fdecec;--warn:#8a5800;--warn-bg:#fdf3e1;--skip:#5d6472;--skip-bg:#eef0f3;--accent:#2f5bd3}
@media (prefers-color-scheme:dark){:root{--bg:#0f1115;--card:#171a20;--fg:#e7e9ee;--muted:#98a0ae;--line:#272b33;--ok:#4ade80;--ok-bg:#12291b;--err:#f87171;--err-bg:#2f1515;--warn:#fbbf24;--warn-bg:#2d2310;--skip:#98a0ae;--skip-bg:#22262e;--accent:#7aa2ff}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:var(--accent);text-decoration:none}a:hover{text-decoration:underline}
code{font:13px ui-monospace,SFMono-Regular,Consolas,monospace;background:var(--skip-bg);padding:1px 5px;border-radius:4px}
.wrap{max-width:1080px;margin:0 auto;padding:32px 20px 64px}
header{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px;margin-bottom:24px}
h1{margin:0;font-size:26px;letter-spacing:-.01em}
.sub{color:var(--muted);font-size:14px;margin-top:4px}
.verdict{font-weight:600;padding:8px 14px;border-radius:999px}
.verdict.ok{background:var(--ok-bg);color:var(--ok)}.verdict.error{background:var(--err-bg);color:var(--err)}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:24px}
.tile{background:var(--card);border:1px solid var(--line);border-left:4px solid var(--skip);border-radius:10px;padding:12px 14px;display:flex;flex-direction:column}
.tile.ok{border-left-color:var(--ok)}.tile.error{border-left-color:var(--err)}.tile.warning{border-left-color:var(--warn)}
.tile .k{color:var(--muted);font-size:13px}.tile .n{font-size:22px;font-weight:650}.tile small{font-size:13px;font-weight:500;color:var(--muted)}
.toolbar{position:sticky;top:0;z-index:2;background:var(--bg);padding:10px 0;display:flex;flex-wrap:wrap;gap:10px;align-items:center;border-bottom:1px solid var(--line);margin-bottom:16px}
.toolbar input{flex:1 1 240px;padding:8px 12px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--fg);font:inherit}
.seg{display:flex;border:1px solid var(--line);border-radius:8px;overflow:hidden}
.seg button{border:0;background:var(--card);color:var(--fg);padding:8px 12px;font:inherit;cursor:pointer}
.seg button+button{border-left:1px solid var(--line)}.seg button[aria-pressed=true]{background:var(--accent);color:#fff}
.chips{display:flex;flex-wrap:wrap;gap:6px;width:100%}
.chip{font-size:13px;padding:3px 10px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--fg)}
.chip b{margin-left:4px}.chip.ok b{color:var(--ok)}.chip.error b{color:var(--err)}
.theme{margin-bottom:28px;scroll-margin-top:120px}
.theme h2{font-size:18px;display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 10px}
.rule{background:var(--card);border:1px solid var(--line);border-radius:10px;margin-bottom:6px}
.rule summary,.rule .row{display:grid;grid-template-columns:90px 1fr auto;gap:12px;align-items:start;padding:10px 14px}
.rule summary{cursor:pointer;list-style:none}.rule summary::-webkit-details-marker{display:none}
.rule summary:hover{background:var(--skip-bg);border-radius:10px}
.rule summary .id::before{content:"▸ ";color:var(--muted)}.rule[open] summary .id::before{content:"▾ "}
.id{font:600 13px ui-monospace,SFMono-Regular,Consolas,monospace;padding-top:2px}
.where{display:block;color:var(--muted);font-size:13px;margin-top:2px}
.badge{white-space:nowrap;font-size:12px;font-weight:600;padding:3px 9px;border-radius:999px;display:inline-flex;gap:6px;align-items:center}
.badge.ok{background:var(--ok-bg);color:var(--ok)}.badge.error{background:var(--err-bg);color:var(--err)}
.badge.warning,.badge.unchecked{background:var(--warn-bg);color:var(--warn)}.badge.skipped{background:var(--skip-bg);color:var(--skip)}
.count{border:1px solid currentColor;border-radius:999px;padding:0 6px}
.violations{list-style:none;margin:0;padding:0 14px 12px 116px;display:grid;gap:8px}
.v{font-size:13px;display:grid;gap:2px;border-left:3px solid var(--err);padding-left:10px}.v.warning{border-left-color:var(--warn)}
.v a{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;word-break:break-all}.v span{color:var(--muted)}
.more{color:var(--muted);font-size:13px}
.empty{display:none;color:var(--muted);text-align:center;padding:24px}
footer{color:var(--muted);font-size:13px;border-top:1px solid var(--line);padding-top:16px;margin-top:32px}
@media (max-width:640px){.rule summary,.rule .row{grid-template-columns:1fr}.violations{padding-left:14px}}
</style>
</head>
<body>
<div class="wrap">
<header>
<div>
<h1>Conformité aux conventions</h1>
<div class="sub">DeputyDex · front · branche <code>${esc(gh.ref)}</code> · commit ${commit}${run} · <time datetime="${generated}">${generated}</time></div>
</div>
<div class="verdict ${ok ? "ok" : "error"}">${esc(headline(report))}</div>
</header>
<div class="tiles">${tiles}</div>
<div class="toolbar">
<input type="search" id="q" placeholder="Chercher une règle : ARCH-08, couleur, repository…" aria-label="Chercher une règle">
<div class="seg" role="group" aria-label="Filtrer les règles">
<button type="button" data-filter="all" aria-pressed="true">Toutes</button>
<button type="button" data-filter="bad" aria-pressed="false">En écart</button>
<button type="button" data-filter="ok" aria-pressed="false">Respectées</button>
</div>
<nav class="chips" aria-label="Thèmes">${nav}</nav>
</div>
<main>
${sections}
<section class="theme" id="presets"><h2>Règles des presets <code>Next · React · TypeScript</code></h2>${presetRows}</section>
<p class="empty" id="empty">Aucune règle ne correspond.</p>
</main>
<footer>
Chaque règle est décrite dans ${link(gh.blob(DOC), `<code>${DOC}</code>`)}, à la ligne de son identifiant.
En local : <code>npm run conformite</code>. Page régénérée à chaque push sur <code>main</code>.
</footer>
</div>
<script>
const q = document.getElementById("q");
const buttons = [...document.querySelectorAll("[data-filter]")];
let filter = "all";
const time = document.querySelector("time");
time.textContent = new Date(time.dateTime).toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short" });
function matches(status) {
  if (filter === "bad") return status === "error" || status === "unchecked";
  if (filter === "ok") return status === "ok" || status === "warning";
  return true;
}
function apply() {
  const s = q.value.trim().toLowerCase();
  let any = false;
  for (const section of document.querySelectorAll(".theme")) {
    let shown = 0;
    for (const rule of section.querySelectorAll(".rule")) {
      const visible = matches(rule.dataset.status) && (!s || rule.dataset.search.includes(s) || rule.textContent.toLowerCase().includes(s));
      rule.hidden = !visible;
      if (visible) shown++;
    }
    section.hidden = shown === 0;
    if (shown) any = true;
  }
  document.getElementById("empty").style.display = any ? "none" : "block";
}
function setFilter(value) {
  filter = value;
  for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.filter === value));
  apply();
}
q.addEventListener("input", apply);
for (const b of buttons) b.addEventListener("click", () => setFilter(b.dataset.filter));
if (location.hash === "#ecarts") setFilter("bad");
</script>
</body>
</html>
`;
}

// ---------------------------------------------------------------------------
// Entrée
// ---------------------------------------------------------------------------

const args = process.argv.slice(2);
const htmlAt = args.indexOf("--html");
const htmlPath = htmlAt >= 0 ? args[htmlAt + 1] : undefined;
const positional = htmlAt >= 0 ? [...args.slice(0, htmlAt), ...args.slice(htmlAt + 2)] : args;
const [eslintLog = "eslint.log", typecheckLog = "typecheck.log", conventionsLog = "conventions.log"] = positional;

/** Issue d'une étape GitHub : success, failure, cancelled ou skipped (cancelled compte comme un échec). */
const outcome = (name: string): Outcome => {
    const value = process.env[name] ?? "success";
    if (value === "success" || value === "skipped") return value;
    return "failure";
};

const report = buildReport(
    { eslint: eslintLog, typecheck: typecheckLog, conventions: conventionsLog },
    { eslint: outcome("ESLINT"), typecheck: outcome("TYPECHECK"), conventions: outcome("CONVENTIONS") },
);

process.stdout.write(renderMarkdown(report) + "\n");
if (htmlPath) {
    mkdirSync(dirname(htmlPath), { recursive: true });
    writeFileSync(htmlPath, renderHtml(report));
}
