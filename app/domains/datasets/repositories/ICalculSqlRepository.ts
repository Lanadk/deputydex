import type { CalculSqlFile } from "@/app/domains/datasets/calcul-sql";

export interface ICalculSqlRepository {
    /** Contenu du fichier ; null s'il n'existe pas. */
    getSql(fichier: CalculSqlFile): Promise<string | null>;
}
