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
    /** Le numéro du document, le même à chaque fois qu'il est rendu. */
    refOf(kind: ContentKind, item: ContentEntity): number;
    /** Les sources dont le numéro figure dans la réponse. */
    citedIn(answer: string): AssistantSourceDTO[];
}

/** Numérote les documents donnés au modèle : il cite un numéro, jamais une adresse qu'il pourrait inventer. */
export function createSourceBook(): SourceBook {
    const sources = new Map<string, AssistantSourceDTO>();
    return {
        refOf(kind, item) {
            const key = `${kind}:${item.id}`;
            const known = sources.get(key);
            if (known) return known.ref;
            const source = { ref: sources.size + 1, title: titleOf(kind, item), url: urlOf(kind, item) };
            sources.set(key, source);
            return source.ref;
        },
        citedIn(answer) {
            const cited = new Set(
                [...answer.matchAll(/\[(\d+(?:\s*,\s*\d+)*)\]/g)].flatMap((match) => (match[1] ?? "").split(",").map(Number)),
            );
            return [...sources.values()].filter((source) => cited.has(source.ref));
        },
    };
}
