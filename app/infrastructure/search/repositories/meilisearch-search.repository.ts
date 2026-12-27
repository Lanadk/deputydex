import "server-only";

import { HIGHLIGHT_END, HIGHLIGHT_START, SEARCH_PAGE_SIZE } from "@/app/domains/search/constants/search.constants";
import type { SearchHitEntity, VotePosition } from "@/app/domains/search/entities/search-hit.entity";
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
    forUids?: string[];
    againstUids?: string[];
    abstentionUids?: string[];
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

/** Le champ d'un scrutin qui liste les votants de chaque position. */
const VOTERS: [VotePosition, "forUids" | "againstUids" | "abstentionUids"][] = [
    ["for", "forUids"],
    ["against", "againstUids"],
    ["abstention", "abstentionUids"],
];

function positionOf(document: Document, actorUids: string[] | null): VotePosition | null {
    const [uid, ...others] = actorUids ?? [];
    if (!uid || others.length > 0) return null;
    return VOTERS.find(([, field]) => document[field]?.includes(uid))?.[0] ?? null;
}

function toEntity(
    { _formatted, ...document }: Omit<Hit, "_federation">,
    kind: SearchKind,
    actorUids: string[] | null,
): SearchHitEntity {
    const { votesFor, votesAgainst } = document;
    return {
        id: document.id,
        kind,
        position: positionOf(document, actorUids),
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
/** Les auteurs d'un contenu ; sur un scrutin, ceux qui ont voté. */
function actorFilter(kind: SearchKind, actorUids: string[] | null): string | null {
    if (actorUids === null) return null;
    const uids = JSON.stringify(actorUids);
    if (kind !== "ballots") return `actorUids IN ${uids}`;
    return VOTERS.map(([, field]) => `${field} IN ${uids}`).join(" OR ");
}

function toFilter(kind: SearchKind, criteria: SearchCriteria): string[] {
    const { since, until, type, legislature, answered, groupCodes, actorUids, ministries, outcome, dossier } = criteria;
    return [
        since === null ? null : `date >= ${since}`,
        until === null ? null : `date <= ${until}`,
        type === null ? null : `category = ${type}`,
        legislature === null ? null : `legislature = ${legislature}`,
        answered === null ? null : `answered = ${answered}`,
        groupCodes.length === 0 ? null : `groupCodes IN ${JSON.stringify(groupCodes)}`,
        actorFilter(kind, actorUids),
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

function toFacets(criteria: SearchCriteria, distributions: Response["facetDistribution"][]) {
    return Object.fromEntries(
        criteria.facets.map((facet) => {
            const counts = new Map<string, number>();
            for (const distribution of distributions) {
                for (const [value, count] of Object.entries(distribution?.[FACET_FIELDS[facet]] ?? {})) {
                    counts.set(value, (counts.get(value) ?? 0) + count);
                }
            }
            const rows = [...counts].map(([value, count]) => ({ value, count }));
            return [facet, rows.sort((a, b) => b.count - a.count)];
        }),
    );
}

export const meilisearchSearchRepository: ISearchRepository = {
    async overview(criteria, size) {
        if (criteria.kinds.length === 0) return { sections: [], facets: {} };
        const fields = criteria.facets.map((facet) => FACET_FIELDS[facet]);
        const queries = criteria.kinds.map((kind) => ({
            ...toQuery(kind, criteria),
            page: 1,
            hitsPerPage: size,
            ...(fields.length > 0 && { facets: fields }),
        }));
        try {
            const { results } = await searchIndexes<{ results: (Response & { indexUid: SearchKind })[] }>({ queries });
            return {
                sections: results.map(({ indexUid, hits, totalHits }) => ({
                    kind: indexUid,
                    total: totalHits,
                    hits: hits.map((hit) => toEntity(hit, indexUid, criteria.actorUids)),
                })),
                facets: toFacets(
                    criteria,
                    results.map((result) => result.facetDistribution),
                ),
            };
        } catch (error) {
            throw new Error("Failed to search", { cause: error });
        }
    },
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
            const hits = body.hits.map((hit) => toEntity(hit, hit._federation.indexUid, criteria.actorUids));
            return { hits, total: body.totalHits, facets: toFacets(criteria, [body.facetDistribution]) };
        } catch (error) {
            throw new Error("Failed to search", { cause: error });
        }
    },
};
