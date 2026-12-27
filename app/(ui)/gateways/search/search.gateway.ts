import type { SearchOptionsDTO } from "@/app/domains/search/dto/search-options.dto";
import type { SearchResultDTO } from "@/app/domains/search/dto/search-result.dto";
import type { ISearchGateway } from "@/app/domains/search/gateways/ISearchGateway";
import { getJson } from "@/app/(ui)/_shared/http/get-json";

export const searchGateway: ISearchGateway = {
    search: (params) =>
        getJson<SearchResultDTO>(`/api/search?${new URLSearchParams(params)}`, {
            errorMessage: "Failed to search",
        }),
    getOptions: () => getJson<SearchOptionsDTO>("/api/search/options", { errorMessage: "Failed to get search options" }),
};
