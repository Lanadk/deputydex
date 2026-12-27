import "server-only";

import type { TypeQuestion } from "@/app/domains/questions/question-type";
import { HIGHLIGHT_END, HIGHLIGHT_START, SEARCH_PAGE_SIZE } from "@/app/domains/search/constants/search.constants";
import type { SearchHitEntity } from "@/app/domains/search/entities/search-hit.entity";
import type { SearchCriteria } from "@/app/domains/search/filters/search.filters";
import type { ISearchRepository } from "@/app/domains/search/repositories/ISearchRepository";
import { searchIndex } from "@/app/infrastructure/search/meilisearch-client";

/** Index alimenté par `deputydex-search`. */
const INDEX = "questions";
const EXCERPT_WORDS = 40;

type Document = {
    id: string;
    type: "question";
    title: string;
    text: string;
    category: TypeQuestion | null;
    author: string | null;
    groupCodes: string[];
    legislature: number | null;
    date: number | null;
    answered: boolean;
    url: string;
};

type Response = {
    hits: (Document & { _formatted: { title: string; text: string } })[];
    totalHits: number;
    facetDistribution?: { actorUids?: Record<string, number> };
};

function toEntity({ _formatted, ...document }: Response["hits"][number]): SearchHitEntity {
    return {
        id: document.id,
        type: document.type,
        title: _formatted.title,
        excerpt: _formatted.text,
        category: document.category,
        author: document.author,
        groupCodes: document.groupCodes,
        legislature: document.legislature,
        date: document.date,
        answered: document.answered,
        url: document.url,
    };
}

/** Les textes sont échappés par `JSON.stringify` ; les autres valeurs sont des nombres ou des listes fermées. */
function toFilter({ since, until, type, legislature, answered, groupCodes, actorUid }: SearchCriteria): string[] {
    return [
        since === null ? null : `date >= ${since}`,
        until === null ? null : `date <= ${until}`,
        type === null ? null : `category = ${type}`,
        legislature === null ? null : `legislature = ${legislature}`,
        answered === null ? null : `answered = ${answered}`,
        groupCodes.length === 0 ? null : `groupCodes IN ${JSON.stringify(groupCodes)}`,
        actorUid === null ? null : `actorUids = ${JSON.stringify(actorUid)}`,
    ].filter((clause) => clause !== null);
}

function toRequest(criteria: SearchCriteria) {
    const byDate = criteria.sort !== "relevance";
    return {
        q: criteria.text,
        page: criteria.page,
        hitsPerPage: SEARCH_PAGE_SIZE,
        filter: toFilter(criteria),
        ...(byDate && { sort: [criteria.sort === "recent" ? "date:desc" : "date:asc"] }),
        ...(criteria.countAuthors && { facets: ["actorUids"] }),
        // Triés par date ou comptés par auteur, des résultats approchants fausseraient la réponse :
        // tous les mots sont exigés. Sinon les plus courants sont abandonnés d'abord.
        matchingStrategy: byDate || criteria.countAuthors ? "all" : "frequency",
        attributesToHighlight: ["title", "text"],
        attributesToCrop: ["text"],
        cropLength: EXCERPT_WORDS,
        highlightPreTag: HIGHLIGHT_START,
        highlightPostTag: HIGHLIGHT_END,
    };
}

export const meilisearchSearchRepository: ISearchRepository = {
    async search(criteria) {
        try {
            const body = await searchIndex<Response>(INDEX, toRequest(criteria));
            const authorCounts = Object.entries(body.facetDistribution?.actorUids ?? {})
                .map(([uid, count]) => ({ uid, count }))
                .sort((a, b) => b.count - a.count);
            return { hits: body.hits.map(toEntity), total: body.totalHits, authorCounts };
        } catch (error) {
            throw new Error("Failed to search", { cause: error });
        }
    },
};
