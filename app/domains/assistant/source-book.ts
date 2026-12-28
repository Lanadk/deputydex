import type { AssistantSourceDTO } from "@/app/domains/assistant/dto/assistant-answer.dto";
import type { ContentEntity, ContentKind } from "@/app/domains/assistant/entities/content.entity";
import { CONTENT_KINDS } from "@/app/domains/assistant/references/content-kinds";

const text = (value: unknown) => (typeof value === "string" && value ? value : null);

/** `date` est indexée en secondes, à minuit UTC. */
export const isoDay = (seconds: unknown) =>
    typeof seconds === "number" ? new Date(seconds * 1000).toISOString().slice(0, 10) : null;

function urlOf(kind: ContentKind, item: ContentEntity): string | null {
    if (kind === "deputes") return `/deputes/${item.id}`;
    if (kind === "groupes") return `/groupes/${text(item.currentCode) ?? item.id}`;
    return text(item.url);
}

function titleOf(kind: ContentKind, item: ContentEntity): string {
    if (kind === "deputes") return `${item.firstName} ${item.lastName}`;
    if (kind === "groupes") return text(item.label) ?? item.id;
    return [CONTENT_KINDS[kind].label, text(item.author), isoDay(item.date), text(item.title)].filter(Boolean).join(" · ");
}

export interface SourceBook {
    /** Retient un document donné au modèle : lui seul peut ensuite être cité. */
    add(kind: ContentKind, item: ContentEntity): void;
    /** Remplace les identifiants cités par des numéros, dans l'ordre du texte. */
    number(answer: string): { text: string; sources: AssistantSourceDTO[] };
}

const CITATION = /\s?\[([\w-]+(?:\s*[,;]\s*[\w-]+)*)\]/g;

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
        number(answer) {
            const cited = new Map<string, AssistantSourceDTO>();
            const refOf = (id: string) => {
                const source = known.get(id);
                if (!source) return [];
                const entry = cited.get(id) ?? { ref: cited.size + 1, ...source };
                cited.set(id, entry);
                return [entry.ref];
            };
            const text = answer.replace(CITATION, (whole, list: string) => {
                const refs = list.split(/\s*[,;]\s*/).flatMap(refOf);
                if (refs.length) return ` [${refs.join(", ")}]`;
                // « [sic] » n'est pas une citation : un identifiant ou un numéro contient un chiffre.
                return /\d/.test(list) ? "" : whole;
            });
            return { text, sources: [...cited.values()] };
        },
    };
}
