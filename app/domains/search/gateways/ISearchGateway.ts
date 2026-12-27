import type { PaginatedResult } from "@/app/_shared/pagination/paginated-result";
import type { SearchHitDTO } from "@/app/domains/search/dto/search-hit.dto";

export interface ISearchGateway {
    search(query: string, page: number): Promise<PaginatedResult<SearchHitDTO>>;
}
