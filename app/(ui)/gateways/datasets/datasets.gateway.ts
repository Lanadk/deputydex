import {IDatasetsGateway} from "@/app/domains/datasets/gateways/IDatasetsGateway";

export const datasetsGateway: IDatasetsGateway = {

    async getLastUpdate(): Promise<Date> {
        const res = await fetch(`/api/datasets/lastupdate`);

        if (!res.ok) {
            throw new Error("Failed to fetch last update");
        }

        return res.json();
    },
}