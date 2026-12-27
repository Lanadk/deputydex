import { SEARCH_MAX_PAGE, SEARCH_QUERY_MAX_LENGTH } from "@/app/domains/search/constants/search.constants";

export type SearchFilters = {
    query: string;
    page: number;
};

/** Lit `q` et `page` ; une valeur absente ou invalide est remplacée, jamais refusée. */
export function parseSearchFilters(params: { q: string | null; page: string | null }): SearchFilters {
    const page = Number(params.page);
    return {
        query: (params.q ?? "").trim().slice(0, SEARCH_QUERY_MAX_LENGTH),
        page: Number.isInteger(page) && page > 0 ? Math.min(page, SEARCH_MAX_PAGE) : 1,
    };
}
