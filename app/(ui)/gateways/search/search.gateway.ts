import type { SearchOptionsDTO, SearchResultDTO } from "@lanadk/deputydex-contracts";
import type { ISearchGateway } from "@/app/domains/search/gateways/ISearchGateway";
import { getJson } from "@/app/(ui)/_shared/http/get-json";

export const searchGateway: ISearchGateway = {
    search: (params) =>
        getJson<SearchResultDTO>(`/api/search?${new URLSearchParams(params)}`, {
            errorMessage: "Failed to search",
        }),
    getOptions: () => getJson<SearchOptionsDTO>("/api/search/options", { errorMessage: "Failed to get search options" }),
};
