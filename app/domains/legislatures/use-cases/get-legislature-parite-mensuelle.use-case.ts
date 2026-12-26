import { ILegislaturePariteRepository } from "@/app/domains/legislatures/repositories/ILegislaturePariteRepository";
import { LegislaturePariteMensuelleDTO } from "@/app/domains/legislatures/dto/legislature-parite-mensuelle.dto";
import { mapLegislaturePariteMensuelleToPointDTO } from "@/app/domains/legislatures/mappers/legislature-parite-mensuelle.mapper";
import { err, isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";

/** Points dans l'ordre des dates. */
export function sortParitePoints(points: LegislaturePariteMensuelleDTO["points"]): LegislaturePariteMensuelleDTO["points"] {
    return [...points].sort((a, b) => a.date.localeCompare(b.date));
}

export async function getLegislaturePariteMensuelleUseCase(
    repository: ILegislaturePariteRepository,
    legislature: number
): Promise<Result<LegislaturePariteMensuelleDTO, "NOT_FOUND" | "DB_ERROR">> {
    const result = await fromRepository(() => repository.getPariteMensuelle(legislature));
    if (isErr(result)) return result;

    // La moyenne et l'état de la législature sont les mêmes sur toutes les lignes.
    const [first] = result.data;
    if (!first) return err("NOT_FOUND");

    return ok({
        isOver: first.terminee,
        averagePercent: first.pct_femmes_moyen,
        points: sortParitePoints(result.data.map(mapLegislaturePariteMensuelleToPointDTO)),
    });
}
