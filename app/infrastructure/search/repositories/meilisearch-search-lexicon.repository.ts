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
            const [groups, deputies] = await Promise.all([
                readAll<GroupEntity>("groups"),
                readAll<DeputyEntity>("deputies"),
            ]);
            return { groups, deputies };
        } catch (error) {
            throw new Error("Failed to read the search lexicon", { cause: error });
        }
    },
};
