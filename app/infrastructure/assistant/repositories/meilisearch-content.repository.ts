import "server-only";

import type { ContentEntity, ContentKind } from "@/app/domains/assistant/entities/content.entity";
import { latestNonInscritCode, withoutTechnicalGroup } from "@/app/domains/assistant/non-inscrits";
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
    facetDistribution?: Record<string, Record<string, number>>;
}

/** Le titre d'un débat est répété sur chaque intervention : une expression se compte dans le texte. */
const textOnly = (kind: ContentKind, phrase: string) => phrase && CONTENT_KINDS[kind].countable && { attributesToSearchOn: ["text"] };

/** Les groupes et les députés portent encore le groupe technique « NI » : il ne sort pas d'ici. */
async function cleaned(kind: ContentKind, items: ContentEntity[]): Promise<ContentEntity[]> {
    if (kind !== "groupes" && !(kind === "deputes" && items.some(({ currentGroup }) => currentGroup === "NI"))) return items;
    const { hits } = await searchIndex<EngineResponse>(INDEXES.groupes, { q: "", limit: 1000 });
    const latest = latestNonInscritCode(hits);
    return items.map((item) => withoutTechnicalGroup(item, latest));
}

export const meilisearchContentRepository: IContentRepository = {
    async search(kind, { words, phrase, filters, sort, offset, limit, fields }) {
        try {
            const { hits, estimatedTotalHits } = await searchIndex<EngineResponse>(INDEXES[kind], {
                q: [phrase && `"${phrase}"`, words].filter(Boolean).join(" "),
                offset,
                limit,
                matchingStrategy: phrase ? "all" : "frequency",
                ...(filters.length && { filter: filters }),
                ...(sort.length && { sort }),
                ...(fields && { attributesToRetrieve: fields }),
                ...textOnly(kind, phrase),
            });
            return { total: estimatedTotalHits ?? hits.length, items: await cleaned(kind, hits) };
        } catch (error) {
            throw new Error(`Failed to search ${kind} for the assistant`, { cause: error });
        }
    },

    async tally(kind, { phrase, filters, field }) {
        try {
            const { estimatedTotalHits, facetDistribution } = await searchIndex<EngineResponse>(INDEXES[kind], {
                q: phrase && `"${phrase}"`,
                limit: 0,
                matchingStrategy: "all",
                ...(filters.length && { filter: filters }),
                ...(field && { facets: [field] }),
                ...textOnly(kind, phrase),
            });
            const counts = Object.entries((field && facetDistribution?.[field]) || {}).map(([value, count]) => ({ value, count }));
            return { total: estimatedTotalHits ?? 0, counts: counts.sort((a, b) => b.count - a.count) };
        } catch (error) {
            throw new Error(`Failed to count ${kind} for the assistant`, { cause: error });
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
                return await cleaned(kind, hits.filter((hit) => wanted.has(hit.id)));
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
