import { isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { PaginatedResult } from "@/app/_shared/pagination/paginated-result";
import { SEARCH_PAGE_SIZE } from "@/app/domains/search/constants/search.constants";
import { SearchHitDTO } from "@/app/domains/search/dto/search-hit.dto";
import { SearchFilters } from "@/app/domains/search/filters/search.filters";
import { mapEntityToSearchHitDTO } from "@/app/domains/search/mappers/search-hit.mapper";
import { ISearchRepository } from "@/app/domains/search/repositories/ISearchRepository";

export async function searchUseCase(
    repository: ISearchRepository,
    filters: SearchFilters
): Promise<Result<PaginatedResult<SearchHitDTO>, "DB_ERROR">> {
    // Rien à chercher : le moteur renverrait tous ses documents.
    const read = filters.query
        ? await fromRepository(() => repository.search(filters))
        : ok({ hits: [], total: 0 });
    if (isErr(read)) return read;
    const { hits, total } = read.data;

    return ok({
        items: hits.map(mapEntityToSearchHitDTO),
        total,
        page: filters.page,
        pageSize: SEARCH_PAGE_SIZE,
        pageCount: Math.max(1, Math.ceil(total / SEARCH_PAGE_SIZE)),
    });
}
