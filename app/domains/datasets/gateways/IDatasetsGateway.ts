import type { CalculSqlDTO, MesuresMethodologieDTO } from "@lanadk/deputydex-contracts";


export interface IDatasetsGateway {
    getMesuresMethodologie(): Promise<MesuresMethodologieDTO>;
    getCalculSql(fichier: string): Promise<CalculSqlDTO>;
    getLastUpdate(): Promise<Date>;
}