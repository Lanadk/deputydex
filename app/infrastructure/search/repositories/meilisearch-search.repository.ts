import "server-only";

import type { TypeQuestion } from "@/app/domains/questions/question-type";
import { HIGHLIGHT_END, HIGHLIGHT_START, SEARCH_PAGE_SIZE } from "@/app/domains/search/constants/search.constants";
import type { SearchHitEntity } from "@/app/domains/search/entities/search-hit.entity";
import type { SearchCriteria } from "@/app/domains/search/filters/search.filters";
import type { ISearchRepository } from "@/app/domains/search/repositories/ISearchRepository";

/** Index alimenté par `deputydex-search`. */
const INDEX = "questions";
const EXCERPT_WORDS = 40;
const TIMEOUT_MS = 3000;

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

/** Les valeurs viennent de listes fermées ou sont des nombres : rien de libre n'entre dans le filtre. */
function toFilter({ since, type, legislature, answered }: SearchCriteria): string[] {
    return [
        since === null ? null : `date >= ${since}`,
        type === null ? null : `category = ${type}`,
        legislature === null ? null : `legislature = ${legislature}`,
        answered === null ? null : `answered = ${answered}`,
    ].filter((clause) => clause !== null);
}

function toRequest(criteria: SearchCriteria) {
    const byDate = criteria.sort !== "relevance";
    return {
        q: criteria.query,
        page: criteria.page,
        hitsPerPage: SEARCH_PAGE_SIZE,
        filter: toFilter(criteria),
        ...(byDate && { sort: [criteria.sort === "recent" ? "date:desc" : "date:asc"] }),
        // Triés par date, des résultats approchants passeraient devant : tous les mots sont exigés.
        // Sinon, quand tous ne sont pas trouvés, les plus courants sont abandonnés d'abord.
        matchingStrategy: byDate ? "all" : "frequency",
        attributesToHighlight: ["title", "text"],
        attributesToCrop: ["text"],
        cropLength: EXCERPT_WORDS,
        highlightPreTag: HIGHLIGHT_START,
        highlightPostTag: HIGHLIGHT_END,
    };
}

/** Clé de recherche seule, lue côté serveur : le navigateur ne parle jamais au moteur. */
function readConfig() {
    const url = process.env.MEILI_URL;
    const key = process.env.MEILI_SEARCH_KEY;
    if (!url || !key) throw new Error("Search engine is not configured", { cause: "MEILI_URL or MEILI_SEARCH_KEY is missing" });
    return { url, key };
}

export const meilisearchSearchRepository: ISearchRepository = {
    async search(criteria) {
        const { url, key } = readConfig();
        try {
            const response = await fetch(`${url}/indexes/${INDEX}/search`, {
                method: "POST",
                headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
                body: JSON.stringify(toRequest(criteria)),
                cache: "no-store",
                signal: AbortSignal.timeout(TIMEOUT_MS),
            });
            if (!response.ok) {
                throw new Error(`Search engine answered ${response.status}`, { cause: await response.text() });
            }
            const body = (await response.json()) as Response;
            return { hits: body.hits.map(toEntity), total: body.totalHits };
        } catch (error) {
            throw new Error("Failed to search", { cause: error });
        }
    },
};
