import {IDatasetsGateway} from "@/app/domains/datasets/gateways/IDatasetsGateway";
import {getJson} from "@/app/(ui)/_shared/http/get-json";

export const datasetsGateway: IDatasetsGateway = {
    getLastUpdate: () => getJson<Date>("/api/datasets/lastupdate", { errorMessage: "Failed to fetch last update" }),
};
