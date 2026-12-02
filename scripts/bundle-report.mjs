#!/usr/bin/env node
/**
 * Rapport de poids du JS client, à partir de l'export de l'analyseur de bundle de Next
 * (`next analyze export`, JSON Lines). Lit l'export sur l'entrée standard ou dans le
 * fichier passé en argument ; écrit un rapport Markdown dans le fichier de `--out`,
 * sinon sur la sortie standard.
 *
 *   npm run analyze:report   → .next/diagnostics/analyze/rapport.md
 *   node scripts/bundle-report.mjs export.jsonl --out rapport.md
 *
 * JS initial d'une page = les chunks client que le navigateur charge pour l'afficher
 * (groupes `bootstrap` et `render_dependent`) ; les chunks `async` (imports dynamiques)
 * sont comptés à part. Les tailles compressées sont celles que l'analyseur donne par
 * module (gzip) : une estimation du poids transféré, pas une mesure réseau.
 */
import fs from "node:fs";
import readline from "node:readline";

const TOP = 15;
const args = process.argv.slice(2);
const outIndex = args.indexOf("--out");
const outFile = outIndex >= 0 ? args[outIndex + 1] : null;
const inputFile = args.find((arg, i) => !arg.startsWith("--") && i !== outIndex + 1);
const input = inputFile ? fs.createReadStream(inputFile) : process.stdin;

const isClientJs = (file) => file.startsWith("[client-fs]/") && file.endsWith(".js");
const isPage = (route) => !route.startsWith("/api/") && !route.startsWith("/_");

/** route → { initial: Set<fichier>, async: Set<fichier> } */
const routes = new Map();
/** fichier client → [{ source, size, gzip }] (un chunk est le même fichier quelle que soit la route) */
const parts = new Map();
/** Une partie est répétée pour chaque route qui charge son chunk : comptée une fois. */
const seenParts = new Set();

const routeOf = (name) => {
    if (!routes.has(name)) routes.set(name, { initial: new Set(), async: new Set() });
    return routes.get(name);
};

for await (const line of readline.createInterface({ input, crlfDelay: Infinity })) {
    if (!line) continue;
    const record = JSON.parse(line.replace(/^﻿/, ""));
    if (record.type === "group") {
        const files = record.outputs.filter(isClientJs);
        if (files.length === 0) continue;
        const target = record.kind === "async" ? routeOf(record.route).async : routeOf(record.route).initial;
        files.forEach((file) => target.add(file));
    } else if (record.type === "part" && isClientJs(record.filename) && !seenParts.has(`${record.filename}|${record.source_path}`)) {
        seenParts.add(`${record.filename}|${record.source_path}`);
        if (!parts.has(record.filename)) parts.set(record.filename, []);
        parts.get(record.filename).push({ source: record.source_path, size: record.size, gzip: record.compressed_size });
    }
}

const filePartsOf = (file) => parts.get(file) ?? [];
const sum = (files, key) => [...files].reduce((total, file) => total + filePartsOf(file).reduce((t, p) => t + p[key], 0), 0);
const ko = (bytes) => `${(bytes / 1024).toFixed(1).replace(".", ",")} Ko`;

/** `[project]/node_modules/@mui/x-charts/…` → `@mui/x-charts` ; code du projet → `app/<zone>/<dossier>`. */
function packageOf(source) {
    const path = source.replace(/^\[project\]\//, "");
    const nm = path.match(/node_modules\/((?:@[^/]+\/)?[^/]+)/);
    if (nm) return nm[1];
    return path.split("/").slice(0, 3).join("/");
}

function topPackages(files) {
    const totals = new Map();
    for (const file of files) {
        for (const part of filePartsOf(file)) {
            const name = packageOf(part.source);
            const t = totals.get(name) ?? { size: 0, gzip: 0 };
            t.size += part.size;
            t.gzip += part.gzip;
            totals.set(name, t);
        }
    }
    return [...totals.entries()].sort((a, b) => b[1].gzip - a[1].gzip).slice(0, TOP);
}

/** Pages de démo de la component-library et outil de perf local : regroupées à part. */
const isDemo = (route) => route.startsWith("/component-library") || route.startsWith("/dev/");

const pages = [...routes.entries()].filter(([route]) => isPage(route)).sort((a, b) => sum(b[1].initial, "gzip") - sum(a[1].initial, "gzip"));
const allInitial = new Set(pages.flatMap(([, r]) => [...r.initial]));
const shared = new Set([...allInitial].filter((file) => pages.every(([, r]) => r.initial.has(file))));
const ownOf = (r) => new Set([...r.initial].filter((file) => !shared.has(file)));

const out = [];
const tableRow = ([route, r]) =>
    `| \`${route}\` | ${ko(sum(r.initial, "gzip"))} | ${ko(sum(r.initial, "size"))} | ${ko(sum(ownOf(r), "gzip"))} | ${ko(sum(r.async, "gzip"))} |`;
const tableHead = ["| Page | JS initial (compressé) | JS initial (brut) | Propre à la page (compressé) | Imports dynamiques (compressé) |", "|---|---:|---:|---:|---:|"];
const packagesTable = (files, withRaw) => {
    const lines = withRaw ? ["| Paquet | Compressé | Brut |", "|---|---:|---:|"] : ["| Paquet | Compressé |", "|---|---:|"];
    for (const [name, t] of topPackages(files)) lines.push(withRaw ? `| \`${name}\` | ${ko(t.gzip)} | ${ko(t.size)} |` : `| \`${name}\` | ${ko(t.gzip)} |`);
    return lines;
};

const userPages = pages.filter(([route]) => !isDemo(route));
const demoPages = pages.filter(([route]) => isDemo(route));

out.push("## JS client initial par page", "");
out.push(`Commun à toutes les pages : ${ko(sum(shared, "gzip"))} compressés (${ko(sum(shared, "size"))} bruts).`, "");
out.push(...tableHead, ...userPages.map(tableRow));

if (demoPages.length > 0) {
    out.push("", `<details><summary>Pages de démo (component-library, /dev) : ${demoPages.length} pages</summary>`, "");
    out.push(...tableHead, ...demoPages.map(tableRow), "", "</details>");
}

out.push("", `## Composition du JS commun à toutes les pages (top ${TOP})`, "");
out.push(...packagesTable(shared, true));

out.push("", `## Top ${TOP} des paquets, JS initial de toutes les pages (chaque chunk compté une fois)`, "");
out.push(...packagesTable(allInitial, true));

out.push("", `## JS propre aux pages les plus lourdes (hors JS commun, top ${TOP})`, "");
for (const [route, r] of userPages.slice(0, 5)) {
    out.push(`### \`${route}\``, "", ...packagesTable(ownOf(r), false), "");
}

if (outFile) {
    fs.writeFileSync(outFile, out.join("\n") + "\n");
    console.log(`Rapport écrit dans ${outFile}`);
} else {
    process.stdout.write(out.join("\n") + "\n");
}
