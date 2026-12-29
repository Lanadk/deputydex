import type { SearchOptionsDTO, SearchResultDTO } from "@lanadk/deputydex-contracts";

export interface ISearchGateway {
    /** `params` : les paramètres de l'adresse (`q`, `page`, filtres), tels que lus par `parseSearchFilters`. */
    search(params: Record<string, string>): Promise<SearchResultDTO>;
    getOptions(): Promise<SearchOptionsDTO>;
}
