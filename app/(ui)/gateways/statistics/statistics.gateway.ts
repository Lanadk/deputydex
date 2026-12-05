import { IStatisticsGateway } from "@/app/domains/statistics/gateways/IStatisticsGateway";
import { getJson } from "@/app/(ui)/_shared/http/get-json";

export const statisticsGateway: IStatisticsGateway = {
    fetchStat(domain, slug, params) {
        const search = new URLSearchParams();
        if (params.entityId) search.set("entityId", params.entityId);
        if (params.filters) search.set("filters", JSON.stringify(params.filters));

        const query = search.toString();
        return getJson(`/api/statistics/${domain}/${slug}${query ? `?${query}` : ""}`, {
            errorMessage: `Failed to fetch stat ${domain}/${slug}`,
        });
    },
};
