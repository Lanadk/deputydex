import "server-only";

import type { DeputyEntity, GroupEntity } from "@/app/domains/search/entities/lexicon.entity";
import type { ISearchLexiconRepository } from "@/app/domains/search/repositories/ISearchLexiconRepository";
import { searchIndex } from "@/app/infrastructure/search/meilisearch-client";

/** Au-dessus du nombre de députés de plusieurs législatures. */
const LIMIT = 10_000;

const readAll = async <T>(index: string): Promise<T[]> =>
    (await searchIndex<{ hits: T[] }>(index, { q: "", limit: LIMIT })).hits;

export const meilisearchSearchLexiconRepository: ISearchLexiconRepository = {
    async getLexicon() {
        try {
            const [groups, deputies, ministries] = await Promise.all([
                readAll<GroupEntity>("groups"),
                readAll<DeputyEntity>("deputies"),
                // Les ministères n'ont pas d'index : ce sont les valeurs présentes dans les questions.
                searchIndex<{ facetDistribution?: { ministry?: Record<string, number> } }>("questions", {
                    q: "",
                    limit: 0,
                    facets: ["ministry"],
                }),
            ]);
            return { groups, deputies, ministries: Object.keys(ministries.facetDistribution?.ministry ?? {}) };
        } catch (error) {
            throw new Error("Failed to read the search lexicon", { cause: error });
        }
    },
};
