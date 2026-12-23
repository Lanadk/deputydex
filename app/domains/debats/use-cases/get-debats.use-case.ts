import { isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { PaginatedResult } from "@/app/_shared/pagination/paginated-result";
import { IDebatsRepository } from "@/app/domains/debats/repositories/IDebatsRepository";
import { DebatsFilters, DEBATS_PAGE_SIZE } from "@/app/domains/debats/filters/debats.filters";
import { DebatDTO } from "@/app/domains/debats/dto/debats.dto";
import { mapEntityToDebatDTO } from "@/app/domains/debats/mappers/debats.mapper";

export async function getDebatsUseCase(
    repository: IDebatsRepository,
    filters: DebatsFilters
): Promise<Result<PaginatedResult<DebatDTO>, "DB_ERROR">> {
    const read = await fromRepository(() => repository.getDebatsPage(filters));
    if (isErr(read)) return read;
    const { rows, total } = read.data;

    return ok({
        items: rows.map(mapEntityToDebatDTO),
        total,
        page: filters.page,
        pageSize: DEBATS_PAGE_SIZE,
        pageCount: Math.max(1, Math.ceil(total / DEBATS_PAGE_SIZE)),
    });
}
