import type { SearchOptionsDTO, SearchResultDTO } from "@/app/contracts/api.types";

export interface ISearchGateway {
    /** `params` : les paramètres de l'adresse (`q`, `page`, filtres), tels que lus par `parseSearchFilters`. */
    search(params: Record<string, string>): Promise<SearchResultDTO>;
    getOptions(): Promise<SearchOptionsDTO>;
}
