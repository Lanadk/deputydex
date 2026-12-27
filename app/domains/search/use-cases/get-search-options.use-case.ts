import { isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { SearchOptionsDTO } from "@/app/domains/search/dto/search-options.dto";
import { mapEntityToSearchOptionsDTO } from "@/app/domains/search/mappers/search-options.mapper";
import { ISearchLexiconRepository } from "@/app/domains/search/repositories/ISearchLexiconRepository";

/** Par ordre alphabétique français. */
export function sortSearchOptions({ groups, deputies }: SearchOptionsDTO): SearchOptionsDTO {
    return {
        groups: [...groups].sort((a, b) => a.label.localeCompare(b.label, "fr")),
        deputies: [...deputies].sort((a, b) => a.name.localeCompare(b.name, "fr")),
    };
}

export async function getSearchOptionsUseCase(
    repository: ISearchLexiconRepository,
): Promise<Result<SearchOptionsDTO, "DB_ERROR">> {
    const read = await fromRepository(() => repository.getLexicon());
    if (isErr(read)) return read;
    return ok(sortSearchOptions(mapEntityToSearchOptionsDTO(read.data)));
}
