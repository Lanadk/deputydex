import { TYPES_QUESTION, TypeQuestion } from "@/app/domains/questions/question-type";
import { SEARCH_MAX_PAGE, SEARCH_QUERY_MAX_LENGTH } from "@/app/domains/search/constants/search.constants";

export const SEARCH_SORTS = ["relevance", "recent", "oldest"] as const;
export type SearchSort = (typeof SEARCH_SORTS)[number];

export const SEARCH_PERIODS = ["all", "month", "year", "two-years"] as const;
export type SearchPeriod = (typeof SEARCH_PERIODS)[number];

/** Les contenus cherchés, chacun dans son index. */
export const SEARCH_KINDS = ["questions", "amendments", "speeches", "ballots", "dossiers"] as const;
export type SearchKind = (typeof SEARCH_KINDS)[number];

/** Le sort d'un amendement ou d'un scrutin, lu dans la phrase. */
export type SearchOutcome = "adopted" | "rejected";

/** Sur les scrutins communs à deux députés : le même vote, ou non. */
export type VoteComparison = "same" | "different";

/** Ce que demande le visiteur. */
export type SearchFilters = {
    query: string;
    page: number;
    sort: SearchSort;
    period: SearchPeriod;
    /** `null` : tous les contenus. */
    kind: SearchKind | null;
    type: TypeQuestion | null;
    legislature: number | null;
    answered: boolean | null;
    /** Adoptés ou rejetés : amendements et scrutins. */
    outcome: SearchOutcome | null;
    /** Famille de groupe (`SOC`), choisie dans les filtres. */
    group: string | null;
    /** Uid du député choisi dans les filtres. */
    deputy: string | null;
    /** Un second député, quand la phrase en nomme déjà un : ce qu'ils ont en commun. */
    with: string | null;
    vote: VoteComparison | null;
    /** Uid du dossier dont on veut les amendements et les scrutins. */
    dossier: string | null;
    /** La phrase telle quelle : rien n'en est déduit. */
    literal: boolean;
};

/** Ce sur quoi les résultats peuvent être comptés. */
export type SearchFacet = "authors" | "years" | "groups" | "ministries";

/** Ce que le repository cherche, une fois la phrase interprétée. */
export type SearchCriteria = Pick<SearchFilters, "page" | "sort" | "type" | "legislature" | "answered"> & {
    text: string;
    /** `null` : tous les dossiers. */
    dossier: string | null;
    /** Le second député ; aucun : `null`. */
    companion: string | null;
    vote: VoteComparison | null;
    /** Les index à interroger ; vide : aucun ne peut répondre à ces filtres. */
    kinds: SearchKind[];
    outcome: SearchOutcome | null;
    /** Secondes depuis 1970 : rien de plus ancien. */
    since: number | null;
    /** Secondes depuis 1970 : rien de plus récent. */
    until: number | null;
    /** Vide : tous les groupes. */
    groupCodes: string[];
    /** `null` : tous les auteurs. */
    actorUids: string[] | null;
    /** Intitulés de ministères ; vide : tous. */
    ministries: string[];
    /** Dimensions à compter parmi les résultats. */
    facets: SearchFacet[];
    /** Tous les mots exigés, même par pertinence. */
    allWords?: boolean;
};

type Params = Partial<Record<keyof SearchFilters | "q", string | null>>;

const oneOf = <T extends string>(values: readonly T[], value: string | null | undefined): T | undefined =>
    values.find((candidate) => candidate === value);

const positiveInteger = (value: string | null | undefined): number | null => {
    const number = Number(value);
    return Number.isInteger(number) && number > 0 ? number : null;
};

const matching = (pattern: RegExp, value: string | null | undefined): string | null =>
    value && pattern.test(value) ? value : null;

/** Lit les paramètres d'URL ; une valeur absente ou invalide est remplacée, jamais refusée. */
export function parseSearchFilters(params: Params): SearchFilters {
    const answered = oneOf(["yes", "no"], params.answered);
    return {
        query: (params.q ?? "").trim().slice(0, SEARCH_QUERY_MAX_LENGTH),
        page: Math.min(positiveInteger(params.page) ?? 1, SEARCH_MAX_PAGE),
        sort: oneOf(SEARCH_SORTS, params.sort) ?? "relevance",
        period: oneOf(SEARCH_PERIODS, params.period) ?? "all",
        kind: oneOf(SEARCH_KINDS, params.kind) ?? null,
        type: oneOf(TYPES_QUESTION, params.type) ?? null,
        legislature: positiveInteger(params.legislature),
        answered: answered ? answered === "yes" : null,
        outcome: oneOf(["adopted", "rejected"] as const, params.outcome) ?? null,
        group: matching(/^[A-Z0-9-]{1,20}$/, params.group),
        deputy: matching(/^PA\d{1,10}$/, params.deputy),
        with: matching(/^PA\d{1,10}$/, params.with),
        vote: oneOf(["same", "different"] as const, params.vote) ?? null,
        dossier: matching(/^DLR\w{1,30}$/, params.dossier),
        literal: params.literal === "yes",
    };
}
