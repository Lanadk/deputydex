import type { AssistantSourceDTO } from "@/app/domains/assistant/dto/assistant-answer.dto";
import type { ContentEntity, ContentKind } from "@/app/domains/assistant/entities/content.entity";
import { CONTENT_KINDS } from "@/app/domains/assistant/references/content-kinds";

const text = (value: unknown) => (typeof value === "string" && value ? value : null);

/** `date` est indexée en secondes, à minuit UTC. */
export const isoDay = (seconds: unknown) =>
    typeof seconds === "number" ? new Date(seconds * 1000).toISOString().slice(0, 10) : null;

const frenchDay = (seconds: unknown) => isoDay(seconds)?.split("-").reverse().join("/");

function urlOf(kind: ContentKind, item: ContentEntity): string | null {
    if (kind === "deputes") return `/deputes/${item.id}`;
    if (kind === "groupes") return `/groupes/${text(item.currentCode) ?? item.id}`;
    return text(item.url);
}

function titleOf(kind: ContentKind, item: ContentEntity): string {
    if (kind === "deputes") return `${item.firstName} ${item.lastName}`;
    if (kind === "groupes") return text(item.label) ?? item.id;
    return [CONTENT_KINDS[kind].label, text(item.author), frenchDay(item.date), text(item.title)].filter(Boolean).join(" · ");
}

export interface SourceBook {
    /** Retient un document donné au modèle : lui seul peut ensuite être cité. */
    add(kind: ContentKind, item: ContentEntity): void;
    /** De même pour une page du site qui n'est pas un document du moteur. */
    addPage(id: string, page: { title: string; url: string }): void;
    /** Remplace les identifiants cités par des numéros, dans l'ordre du texte. */
    number(answer: string): { text: string; memory: string; sources: AssistantSourceDTO[] };
}

const CITATION = /\s?\[([\w.-]+(?:\s*[,;]\s*[\w.-]+)*)\]/g;

/**
 * Le modèle cite l'identifiant du document, et les numéros sont posés ici : il
 * renumérote ses sources à sa façon, et un numéro faux mène à un autre document.
 * Une citation qui ne correspond à aucun document donné est retirée.
 */
export function createSourceBook(): SourceBook {
    const known = new Map<string, Omit<AssistantSourceDTO, "ref">>();
    return {
        add(kind, item) {
            if (!known.has(item.id)) known.set(item.id, { title: titleOf(kind, item), url: urlOf(kind, item) });
        },
        addPage(id, page) {
            known.set(id, page);
        },
        number(answer) {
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
            const sources = order.flatMap((id, index) => {
                const source = known.get(id);
                return source ? [{ ref: index + 1, ...source }] : [];
            });
            return { text, memory: rewrite((id) => id), sources };
        },
    };
}
