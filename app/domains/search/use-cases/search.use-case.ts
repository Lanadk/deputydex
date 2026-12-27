import { isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { PaginatedResult } from "@/app/_shared/pagination/paginated-result";
import { assertNever } from "@/app/_shared/utils/assert-never";
import { SEARCH_PAGE_SIZE } from "@/app/domains/search/constants/search.constants";
import { SearchHitDTO } from "@/app/domains/search/dto/search-hit.dto";
import { SearchFilters, SearchPeriod } from "@/app/domains/search/filters/search.filters";
import { mapEntityToSearchHitDTO } from "@/app/domains/search/mappers/search-hit.mapper";
import { ISearchRepository } from "@/app/domains/search/repositories/ISearchRepository";

const SECONDS_PER_DAY = 86_400;

function periodInDays(period: SearchPeriod): number | null {
    switch (period) {
        case "all":
            return null;
        case "month":
            return 30;
        case "year":
            return 365;
        case "two-years":
            return 730;
        default:
            return assertNever(period);
    }
}

/** Début de la période, à minuit UTC comme les dates de l'index. */
export function periodStart(period: SearchPeriod, now: Date): number | null {
    const days = periodInDays(period);
    return days === null ? null : (Math.floor(now.getTime() / 1000 / SECONDS_PER_DAY) - days) * SECONDS_PER_DAY;
}

export async function searchUseCase(
    repository: ISearchRepository,
    { period, ...filters }: SearchFilters,
    now: Date = new Date()
): Promise<Result<PaginatedResult<SearchHitDTO>, "DB_ERROR">> {
    // Rien à chercher : le moteur renverrait tous ses documents.
    const read = filters.query
        ? await fromRepository(() => repository.search({ ...filters, since: periodStart(period, now) }))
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
