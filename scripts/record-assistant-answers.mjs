// Ajoute à docs/15.QUESTIONS-REFERENCE-IA.md les réponses de l'assistante, lues dans ses journaux locaux.
// Un échange déjà noté n'est pas repris : les notes ajoutées à la main restent.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const LOGS = ".assistant-logs";
const FILE = "docs/15.QUESTIONS-REFERENCE-IA.md";
const REVIEW = "Relecture automatique de ta réponse";
const END = "<!-- fin -->";

/** « Combien ? » et « combien » sont la même question. */
const plain = (text) => text.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

function readExchange(name) {
    const messages = (readFileSync(path.join(LOGS, name), "utf8").split("## Messages")[1] ?? "").split("## Outils proposés")[0];
    const parts = messages.split(/^### \d+\. /m).slice(1).map((part) => part.trim());
    const isReview = (part) => part.startsWith("Envoyé au modèle") && part.includes(REVIEW);
    const asked = parts.findLastIndex((part) => part.startsWith("Envoyé au modèle") && !part.includes("**Résultat") && !isReview(part));
    if (asked < 0) return null;
    const turns = parts.slice(asked + 1);
    const tools = turns.flatMap((part) => [...part.matchAll(/^\*\*Demande l'outil « (\w+) »\*\*/gm)].map(([, tool]) => tool));
    const last = turns.at(-1) ?? "";
    const answered = last.startsWith("Le modèle") && !last.includes("**Demande l'outil");
    return {
        id: name.replace(/\.md$/, ""),
        question: parts[asked].replace(/^Envoyé au modèle\s*/, ""),
        answer: answered ? last.replace(/^Le modèle\s*/, "").replace(/^_Réflexion.*$/gm, "").trim() : "(pas de réponse)",
        detail: [tools.length ? tools.join(", ") : "aucun outil", turns.some(isReview) && "réponse reprise après relecture"].filter(Boolean).join(" ; "),
    };
}

const quoted = (text) => text.split("\n").map((line) => `> ${line}`.trimEnd()).join("\n");

const entry = ({ id, question, answer, detail }, listed) =>
    `${listed ? "" : `**Question :** ${question}\n\n`}**Réponse de Lana** (${id} ; ${detail}) — note : à remplir\n\n${quoted(answer)}\n\n`;

if (!existsSync(LOGS)) throw new Error(`Aucun journal : le dossier ${LOGS} n'existe pas.`);
let document = readFileSync(FILE, "utf8");
let added = 0;
for (const name of readdirSync(LOGS).filter((file) => file.endsWith(".md")).sort()) {
    const exchange = readExchange(name);
    if (!exchange || document.includes(`(${exchange.id} ;`)) continue;
    const headings = [...document.matchAll(/^### \d+\. (.+)$/gm)];
    const heading = headings.find(([, question]) => plain(question) === plain(exchange.question));
    const from = heading ? heading.index : document.indexOf("## Autres questions posées");
    const end = document.indexOf(END, from);
    document = document.slice(0, end) + entry(exchange, Boolean(heading)) + document.slice(end);
    added++;
}
writeFileSync(FILE, document);
console.log(`${added} réponse(s) ajoutée(s) à ${FILE}.`);