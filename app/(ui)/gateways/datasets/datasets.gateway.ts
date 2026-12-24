import {IDatasetsGateway} from "@/app/domains/datasets/gateways/IDatasetsGateway";
import type {CalculSqlDTO} from "@/app/domains/datasets/dto/calcul-sql.dto";
import {getJson} from "@/app/(ui)/_shared/http/get-json";

export const datasetsGateway: IDatasetsGateway = {
    getCalculSql: (fichier) =>
        getJson<CalculSqlDTO>(`/api/datasets/sql?fichier=${encodeURIComponent(fichier)}`, { errorMessage: "Failed to fetch calcul SQL" }),
    getLastUpdate: () => getJson<Date>("/api/datasets/lastupdate", { errorMessage: "Failed to fetch last update" }),
};
