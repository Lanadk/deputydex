import type { CalculSqlDTO, MesuresMethodologieDTO } from "@/app/contracts/api.types";


export interface IDatasetsGateway {
    getMesuresMethodologie(): Promise<MesuresMethodologieDTO>;
    getCalculSql(fichier: string): Promise<CalculSqlDTO>;
    getLastUpdate(): Promise<Date>;
}