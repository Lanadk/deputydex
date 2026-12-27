import type { PaginatedResult } from "@/app/_shared/pagination/paginated-result";
import type { SearchHitDTO } from "@/app/domains/search/dto/search-hit.dto";
import type { ISearchGateway } from "@/app/domains/search/gateways/ISearchGateway";
import { getJson } from "@/app/(ui)/_shared/http/get-json";

export const searchGateway: ISearchGateway = {
    search: (params) =>
        getJson<PaginatedResult<SearchHitDTO>>(`/api/search?${new URLSearchParams(params)}`, {
            errorMessage: "Failed to search",
        }),
};
