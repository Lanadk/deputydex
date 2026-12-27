import { TYPES_QUESTION, TypeQuestion } from "@/app/domains/questions/question-type";
import { SEARCH_MAX_PAGE, SEARCH_QUERY_MAX_LENGTH } from "@/app/domains/search/constants/search.constants";

export const SEARCH_SORTS = ["relevance", "recent", "oldest"] as const;
export type SearchSort = (typeof SEARCH_SORTS)[number];

export const SEARCH_PERIODS = ["all", "month", "year", "two-years"] as const;
export type SearchPeriod = (typeof SEARCH_PERIODS)[number];

/** Ce que demande le visiteur. */
export type SearchFilters = {
    query: string;
    page: number;
    sort: SearchSort;
    period: SearchPeriod;
    type: TypeQuestion | null;
    legislature: number | null;
    answered: boolean | null;
};

/** Ce que le repository cherche : la période est devenue une date. */
export type SearchCriteria = Omit<SearchFilters, "period"> & {
    /** Secondes depuis 1970 : rien de plus ancien. */
    since: number | null;
};

type Params = Partial<Record<keyof SearchFilters | "q", string | null>>;

const oneOf = <T extends string>(values: readonly T[], value: string | null | undefined): T | undefined =>
    values.find((candidate) => candidate === value);

const positiveInteger = (value: string | null | undefined): number | null => {
    const number = Number(value);
    return Number.isInteger(number) && number > 0 ? number : null;
};

/** Lit les paramètres d'URL ; une valeur absente ou invalide est remplacée, jamais refusée. */
export function parseSearchFilters(params: Params): SearchFilters {
    const answered = oneOf(["yes", "no"], params.answered);
    return {
        query: (params.q ?? "").trim().slice(0, SEARCH_QUERY_MAX_LENGTH),
        page: Math.min(positiveInteger(params.page) ?? 1, SEARCH_MAX_PAGE),
        sort: oneOf(SEARCH_SORTS, params.sort) ?? "relevance",
        period: oneOf(SEARCH_PERIODS, params.period) ?? "all",
        type: oneOf(TYPES_QUESTION, params.type) ?? null,
        legislature: positiveInteger(params.legislature),
        answered: answered ? answered === "yes" : null,
    };
}
