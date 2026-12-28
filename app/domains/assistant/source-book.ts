import { cardOf, findRow, readableLabel, splitMarks, type FigureRow } from "@/app/domains/assistant/answer-displays";
import type { AssistantAnswerDTO, AssistantCardDTO, AssistantFigureDTO, AssistantSourceDTO, AssistantStatisticDTO } from "@/app/domains/assistant/dto/assistant-answer.dto";
import type { ContentEntity, ContentKind } from "@/app/domains/assistant/entities/content.entity";
import { interventionPath } from "@/app/domains/debats/intervention-path";
import { CONTENT_KINDS } from "@/app/domains/assistant/references/content-kinds";
import { passageOf } from "@/app/domains/assistant/source-passage";

const text = (value: unknown) => (typeof value === "string" && value ? value : null);

/** `date` est indexée en secondes, à minuit UTC. */
export const isoDay = (seconds: unknown) =>
    typeof seconds === "number" ? new Date(seconds * 1000).toISOString().slice(0, 10) : null;

const frenchDay = (seconds: unknown) => isoDay(seconds)?.split("-").reverse().join("/");

function urlOf(kind: ContentKind, item: ContentEntity): string | null {
    if (kind === "deputes") return `/deputes/${item.id}`;
    if (kind === "groupes") return `/groupes/${text(item.currentCode) ?? item.id}`;
    if (kind === "debats") return interventionPath(item.id);
    // Une réunion n'a pas de page sur le site.
    if (kind === "reunions") return null;
    return text(item.url);
}

function titleOf(kind: ContentKind, item: ContentEntity): string {
    if (kind === "deputes") return `${item.firstName} ${item.lastName}`;
    if (kind === "groupes") return text(item.label) ?? item.id;
    return text(item.title) ?? CONTENT_KINDS[kind].label;
}

function detailOf(kind: ContentKind, item: ContentEntity): string {
    if (kind === "deputes") return text(item.currentGroup) ?? "";
    if (kind === "groupes") return text(item.currentCode) ?? "";
    const groups = Array.isArray(item.groupCodes) ? item.groupCodes.join(", ") : null;
    const legislature = typeof item.legislature === "number" ? `${item.legislature}e législature` : null;
    return [text(item.author), groups, frenchDay(item.date), kind === "scrutins" ? text(item.category) : null, legislature].filter(Boolean).join(" · ");
}

/** Une source en une ligne : son titre et ce qui la situe. */
export const describeSource = (kind: ContentKind, item: ContentEntity) => [titleOf(kind, item), detailOf(kind, item)].filter(Boolean).join(" · ");

/** Les valeurs d'une statistique, parmi lesquelles la réponse choisit ses chiffres clés. */
interface FigureTable {
    title: string;
    unit?: string;
    period: string;
    rows: FigureRow[];
}

const MAX_FIGURES = 4;
const MAX_CARDS = 6;

export interface SourceBook {
    /** Nombre de documents et de statistiques retenus. */
    size(): number;
    /** Retient un document donné au modèle : lui seul peut ensuite être cité. */
    add(kind: ContentKind, item: ContentEntity): void;
    /** Retient un texte de ce document tel que le modèle l'a reçu : l'extrait montré n'en sort pas. */
    show(id: string, text: string): void;
    /** De même pour une statistique du site ou un comptage. */
    addPage(id: string, page: { origin?: string; title: string; detail: string; url: string | null; statistic?: AssistantStatisticDTO }, figures?: FigureTable): void;
    /** L'identifiant d'un nouveau comptage. */
    nextCountId(): string;
    /** Remplace les identifiants cités par des numéros, dans l'ordre du texte, et les marques par ce qu'elles désignent. */
    number(answer: string): Pick<AssistantAnswerDTO, "text" | "memory" | "sources" | "figures" | "cards">;
}

/** Fin de phrase ou de ligne : une citation porte sur la phrase qui la contient. */
const SENTENCE_END = /(?<=[.!?])\s+|\n+/;

const CITATION = /\s?\[([\w.-]+(?:\s*[,;]\s*[\w.-]+)*)\]/g;

/** Les identifiants entre crochets d'un texte ; ils contiennent tous un chiffre. */
export const citedIds = (text: string): string[] =>
    [...text.matchAll(CITATION)].flatMap(([, list = ""]) => list.split(/\s*[,;]\s*/)).filter((id) => /\d/.test(id));

/**
 * Le modèle cite l'identifiant du document, et les numéros sont posés ici : il
 * renumérote ses sources à sa façon, et un numéro faux mène à un autre document.
 * Une citation qui ne correspond à aucun document donné est retirée.
 * `alreadyCited` : les identifiants des réponses précédentes. Un nouveau comptage n'en reprend aucun.
 */
export function createSourceBook(alreadyCited: string[] = []): SourceBook {
    const known = new Map<string, Omit<AssistantSourceDTO, "ref" | "excerpt">>();
    const shown = new Map<string, string[]>();
    const tables = new Map<string, FigureTable & { url: string }>();
    const cardsById = new Map<string, AssistantCardDTO>();
    return {
        size: () => known.size,
        add(kind, item) {
            if (known.has(item.id)) return;
            const source = { origin: CONTENT_KINDS[kind].label, title: titleOf(kind, item), detail: detailOf(kind, item), url: urlOf(kind, item) };
            known.set(item.id, source);
            const card = cardOf(kind, item, source);
            if (card) cardsById.set(item.id, card);
        },
        show(id, text) {
            shown.set(id, [...(shown.get(id) ?? []), text]);
        },
        addPage(id, page, figures) {
            known.set(id, { origin: "Statistique", ...page });
            if (figures && page.url) tables.set(id, { ...figures, url: page.url });
        },
        nextCountId() {
            let number = known.size + 1;
            while (alreadyCited.includes(`comptage-${number}`)) number++;
            return `comptage-${number}`;
        },
        number(marked) {
            const { text: answer, marks } = splitMarks(marked);
            const rewrite = (labelOf: (id: string) => string | number) =>
                answer.replace(CITATION, (whole, list: string) => {
                    const ids = list.split(/\s*[,;]\s*/).filter((id) => known.has(id));
                    if (ids.length) return ` [${ids.map(labelOf).join(", ")}]`;
                    // « [sic] » n'est pas une citation : un identifiant ou un numéro contient un chiffre.
                    return /\d/.test(list) ? "" : whole;
                });
            const order: string[] = [];
            const text = rewrite((id) => {
                if (!order.includes(id)) order.push(id);
                return order.indexOf(id) + 1;
            });
            const figures = new Map<string, AssistantFigureDTO>();
            const cards = new Map<string, AssistantCardDTO>();
            for (const { kind, id, row } of marks) {
                const card = kind === "carte" ? cardsById.get(id) : undefined;
                if (card && cards.size < MAX_CARDS) cards.set(card.id, card);
                const table = kind === "chiffre" ? tables.get(id) : undefined;
                const found = table && findRow(table.rows, row);
                if (!table || !found || figures.size >= MAX_FIGURES) continue;
                figures.set(`${id}|${found.label}`, { label: readableLabel(found.label), value: found.value, unit: table.unit, period: table.period, title: table.title, url: table.url });
                if (!order.includes(id)) order.push(id);
            }
            const memory = rewrite((id) => id);
            const sentences = memory.split(SENTENCE_END).map((sentence) => ({
                ids: [...sentence.matchAll(CITATION)].flatMap(([, list = ""]) => list.split(/\s*[,;]\s*/)),
                said: sentence.replace(CITATION, ""),
            }));
            const sources = order.flatMap((id, index) => {
                const source = known.get(id);
                const said = sentences.filter(({ ids }) => ids.includes(id)).map((sentence) => sentence.said).join(" ");
                return source ? [{ ref: index + 1, ...source, excerpt: passageOf(shown.get(id) ?? [], said) }] : [];
            });
            return { text, memory, sources, figures: [...figures.values()], cards: [...cards.values()] };
        },
    };
}
