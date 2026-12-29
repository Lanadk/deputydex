import {IDatasetsGateway} from "@/app/domains/datasets/gateways/IDatasetsGateway";
import type { CalculSqlDTO, MesuresMethodologieDTO } from "@lanadk/deputydex-contracts";
import {getJson} from "@/app/(ui)/_shared/http/get-json";

export const datasetsGateway: IDatasetsGateway = {
    getCalculSql: (fichier) =>
        getJson<CalculSqlDTO>(`/api/datasets/sql?fichier=${encodeURIComponent(fichier)}`, { errorMessage: "Failed to fetch calcul SQL" }),
    getMesuresMethodologie: () =>
        getJson<MesuresMethodologieDTO>("/api/datasets/mesures", { errorMessage: "Failed to fetch methodology figures" }),
    getLastUpdate: () => getJson<Date>("/api/datasets/lastupdate", { errorMessage: "Failed to fetch last update" }),
};
