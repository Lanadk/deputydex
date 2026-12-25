import type { CalculSqlDTO } from "@/app/domains/datasets/dto/calcul-sql.dto";

import type { MesuresMethodologieDTO } from "@/app/domains/datasets/dto/mesures-methodologie.dto";

export interface IDatasetsGateway {
    getMesuresMethodologie(): Promise<MesuresMethodologieDTO>;
    getCalculSql(fichier: string): Promise<CalculSqlDTO>;
    getLastUpdate(): Promise<Date>;
}