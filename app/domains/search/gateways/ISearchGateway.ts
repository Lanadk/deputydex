import type { PaginatedResult } from "@/app/_shared/pagination/paginated-result";
import type { SearchHitDTO } from "@/app/domains/search/dto/search-hit.dto";

export interface ISearchGateway {
    /** `params` : les paramètres de l'adresse (`q`, `page`, filtres), tels que lus par `parseSearchFilters`. */
    search(params: Record<string, string>): Promise<PaginatedResult<SearchHitDTO>>;
}
