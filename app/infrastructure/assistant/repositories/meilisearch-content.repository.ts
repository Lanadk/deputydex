import "server-only";

import type { ContentEntity, ContentKind } from "@/app/domains/assistant/entities/content.entity";
import { CONTENT_KINDS } from "@/app/domains/assistant/references/content-kinds";
import type { IContentRepository } from "@/app/domains/assistant/repositories/IContentRepository";
import { searchIndex } from "@/app/infrastructure/search/meilisearch-client";

/** Les index complets de `deputydex-search`, pas ceux de `/search`, qui choisissent. */
const INDEXES: Record<ContentKind, string> = {
    debats: "transcripts",
    amendements: "all_amendments",
    questions: "all_questions",
    reunions: "meetings",
    scrutins: "ballots",
    dossiers: "dossiers",
    deputes: "deputies",
    groupes: "groups",
};

interface EngineResponse {
    hits: ContentEntity[];
    estimatedTotalHits?: number;
}

export const meilisearchContentRepository: IContentRepository = {
    async search(kind, { words, phrase, filters, sort, offset, limit }) {
        try {
            const { hits, estimatedTotalHits } = await searchIndex<EngineResponse>(INDEXES[kind], {
                q: [phrase && `"${phrase}"`, words].filter(Boolean).join(" "),
                offset,
                limit,
                matchingStrategy: phrase ? "all" : "frequency",
                ...(filters.length && { filter: filters }),
                ...(sort.length && { sort }),
                // Le titre d'un débat est répété sur chaque intervention : une expression se compte dans le texte.
                ...(phrase && CONTENT_KINDS[kind].countable && { attributesToSearchOn: ["text"] }),
            });
            return { total: estimatedTotalHits ?? hits.length, items: hits };
        } catch (error) {
            throw new Error(`Failed to search ${kind} for the assistant`, { cause: error });
        }
    },

    async findByIds(kind, ids) {
        if (!ids.length) return [];
        try {
            const wanted = new Set(ids);
            // Les référentiels n'ont pas de filtre sur l'identifiant : ils sont petits, on les lit en entier.
            const small = kind === "deputes" || kind === "groupes";
            if (small) {
                const { hits } = await searchIndex<EngineResponse>(INDEXES[kind], { q: "", limit: 10_000 });
                return hits.filter((hit) => wanted.has(hit.id));
            }
            const { hits } = await searchIndex<EngineResponse>(INDEXES[kind], {
                q: "",
                limit: ids.length,
                filter: `id IN [${ids.map((id) => JSON.stringify(id)).join(", ")}]`,
            });
            return hits;
        } catch (error) {
            throw new Error(`Failed to read ${kind} for the assistant`, { cause: error });
        }
    },
};
