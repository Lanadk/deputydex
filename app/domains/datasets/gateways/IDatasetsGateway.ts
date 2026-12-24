import type { CalculSqlDTO } from "@/app/domains/datasets/dto/calcul-sql.dto";

export interface IDatasetsGateway {
    getCalculSql(fichier: string): Promise<CalculSqlDTO>;
    getLastUpdate(): Promise<Date>;
}