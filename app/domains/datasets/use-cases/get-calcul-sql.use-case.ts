import { err, isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { estCalculSql } from "@/app/domains/datasets/calcul-sql";
import type { CalculSqlDTO } from "@/app/domains/datasets/dto/calcul-sql.dto";
import type { ICalculSqlRepository } from "@/app/domains/datasets/repositories/ICalculSqlRepository";

export async function getCalculSqlUseCase(
    repository: ICalculSqlRepository,
    fichier: string,
): Promise<Result<CalculSqlDTO, "INVALID_INPUT" | "NOT_FOUND" | "DB_ERROR">> {
    if (!estCalculSql(fichier)) return err("INVALID_INPUT");

    const result = await fromRepository(() => repository.getSql(fichier));
    if (isErr(result)) return result;
    if (result.data === null) return err("NOT_FOUND");

    return ok({ fichier, sql: result.data });
}
