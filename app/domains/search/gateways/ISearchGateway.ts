import type { SearchOptionsDTO } from "@/app/domains/search/dto/search-options.dto";
import type { SearchResultDTO } from "@/app/domains/search/dto/search-result.dto";

export interface ISearchGateway {
    /** `params` : les paramètres de l'adresse (`q`, `page`, filtres), tels que lus par `parseSearchFilters`. */
    search(params: Record<string, string>): Promise<SearchResultDTO>;
    getOptions(): Promise<SearchOptionsDTO>;
}
