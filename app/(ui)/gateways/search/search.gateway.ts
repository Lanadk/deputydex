import type { PaginatedResult } from "@/app/_shared/pagination/paginated-result";
import type { SearchHitDTO } from "@/app/domains/search/dto/search-hit.dto";
import type { ISearchGateway } from "@/app/domains/search/gateways/ISearchGateway";
import { getJson } from "@/app/(ui)/_shared/http/get-json";

export const searchGateway: ISearchGateway = {
    search: (query, page) =>
        getJson<PaginatedResult<SearchHitDTO>>(`/api/search?${new URLSearchParams({ q: query, page: String(page) })}`, {
            errorMessage: "Failed to search",
        }),
};
