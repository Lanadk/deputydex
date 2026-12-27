import "server-only";

import { HIGHLIGHT_END, HIGHLIGHT_START, SEARCH_PAGE_SIZE } from "@/app/domains/search/constants/search.constants";
import type { SearchHitEntity } from "@/app/domains/search/entities/search-hit.entity";
import type { SearchCriteria, SearchFacet, SearchKind } from "@/app/domains/search/filters/search.filters";
import type { ISearchRepository } from "@/app/domains/search/repositories/ISearchRepository";
import { searchIndex, searchIndexes } from "@/app/infrastructure/search/meilisearch-client";

/** Les index, alimentés par `deputydex-search`, portent le nom du contenu. */
const EXCERPT_WORDS = 40;
const MAX_FACET_VALUES = 2000;

type Document = {
    id: string;
    title: string;
    text: string;
    category: string | null;
    author: string | null;
    groupCodes: string[];
    legislature: number | null;
    date: number | null;
    url: string | null;
    answered?: boolean;
    results?: string[];
    copies?: number;
    votesFor?: number | null;
    votesAgainst?: number | null;
};

type Hit = Document & {
    _formatted: { title: string; text: string };
    _federation: { indexUid: SearchKind };
};

type Response = {
    hits: Hit[];
    totalHits: number;
    facetDistribution?: Record<string, Record<string, number>>;
};

/** Le champ de l'index derrière chaque dimension. */
const FACET_FIELDS: Record<SearchFacet, string> = {
    authors: "actorUids",
    years: "year",
    groups: "groupCodes",
    ministries: "ministry",
};

function toEntity({ _formatted, _federation, ...document }: Hit): SearchHitEntity {
    const { votesFor, votesAgainst } = document;
    return {
        id: document.id,
        kind: _federation.indexUid,
        title: _formatted.title,
        excerpt: _formatted.text,
        category: document.category,
        author: document.author,
        groupCodes: document.groupCodes,
        legislature: document.legislature,
        date: document.date,
        answered: document.answered ?? null,
        results: document.results ?? [],
        copies: document.copies ?? null,
        votes: votesFor == null || votesAgainst == null ? null : { for: votesFor, against: votesAgainst },
        url: document.url,
    };
}

/** Un amendement liste ses sorts, un scrutin n'a qu'un résultat. */
function outcomeFilter(kind: SearchKind, outcome: SearchCriteria["outcome"]): string | null {
    if (outcome === null) return null;
    if (kind === "amendments") return `results = ${outcome}`;
    return `category = ${JSON.stringify(outcome === "adopted" ? "adopté" : "rejeté")}`;
}

/** Les textes sont échappés par `JSON.stringify` ; les autres valeurs sont des nombres ou des listes fermées. */
function toFilter(kind: SearchKind, criteria: SearchCriteria): string[] {
    const { since, until, type, legislature, answered, groupCodes, actorUids, ministries, outcome, dossier } = criteria;
    return [
        since === null ? null : `date >= ${since}`,
        until === null ? null : `date <= ${until}`,
        type === null ? null : `category = ${type}`,
        legislature === null ? null : `legislature = ${legislature}`,
        answered === null ? null : `answered = ${answered}`,
        groupCodes.length === 0 ? null : `groupCodes IN ${JSON.stringify(groupCodes)}`,
        actorUids === null ? null : `actorUids IN ${JSON.stringify(actorUids)}`,
        ministries.length === 0 ? null : `ministry IN ${JSON.stringify(ministries)}`,
        outcomeFilter(kind, outcome),
        dossier === null ? null : `dossierUid = ${JSON.stringify(dossier)}`,
    ].filter((clause) => clause !== null);
}

function toQuery(kind: SearchKind, criteria: SearchCriteria) {
    const byDate = criteria.sort !== "relevance";
    return {
        indexUid: kind,
        q: criteria.text,
        filter: toFilter(kind, criteria),
        ...(byDate && { sort: [criteria.sort === "recent" ? "date:desc" : "date:asc"] }),
        // Triés par date ou comptés, des résultats approchants fausseraient la réponse :
        // tous les mots sont exigés. Sinon les plus courants sont abandonnés d'abord.
        matchingStrategy: byDate || criteria.facets.length > 0 ? "all" : "frequency",
        attributesToHighlight: ["title", "text"],
        attributesToCrop: ["text"],
        cropLength: EXCERPT_WORDS,
        highlightPreTag: HIGHLIGHT_START,
        highlightPostTag: HIGHLIGHT_END,
    };
}

function toRequest(criteria: SearchCriteria) {
    const fields = criteria.facets.map((facet) => FACET_FIELDS[facet]);
    return {
        federation: {
            page: criteria.page,
            hitsPerPage: SEARCH_PAGE_SIZE,
            ...(fields.length > 0 && {
                facetsByIndex: Object.fromEntries(criteria.kinds.map((kind) => [kind, fields])),
                mergeFacets: { maxValuesPerFacet: MAX_FACET_VALUES },
            }),
        },
        queries: criteria.kinds.map((kind) => toQuery(kind, criteria)),
    };
}

export const meilisearchSearchRepository: ISearchRepository = {
    async getDossierTitle(uid) {
        try {
            const filter = `dossierUid = ${JSON.stringify(uid)}`;
            const body = await searchIndex<{ hits: { title: string }[] }>("dossiers", { q: "", filter, limit: 1 });
            return body.hits[0]?.title ?? null;
        } catch (error) {
            throw new Error("Failed to read a dossier", { cause: error });
        }
    },
    async search(criteria) {
        if (criteria.kinds.length === 0) return { hits: [], total: 0, facets: {} };
        try {
            const body = await searchIndexes<Response>(toRequest(criteria));
            const facets = Object.fromEntries(
                criteria.facets.map((facet) => [
                    facet,
                    Object.entries(body.facetDistribution?.[FACET_FIELDS[facet]] ?? {})
                        .map(([value, count]) => ({ value, count }))
                        .sort((a, b) => b.count - a.count),
                ]),
            );
            return { hits: body.hits.map(toEntity), total: body.totalHits, facets };
        } catch (error) {
            throw new Error("Failed to search", { cause: error });
        }
    },
};
