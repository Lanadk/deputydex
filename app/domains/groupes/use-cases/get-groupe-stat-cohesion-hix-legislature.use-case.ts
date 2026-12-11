import { IGroupesStatsRepository } from "@/app/domains/groupes/repositories/IGroupesStatsRepository";
import { mapGroupeStatCohesionHixLegislatureToDTO } from "@/app/domains/groupes/mappers/groupe-stats-catalog.mapper";
import { GroupeStatCohesionLegislatureDTO } from "@/app/domains/groupes/dto/groupe-stats-catalog.dto";
import { isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";

/** Indice de cohésion de Hix par groupe (sur 100) — mêmes lignes et même ordre que la part des votes alignés. */
export async function getGroupeStatCohesionHixLegislatureUseCase(
    repository: IGroupesStatsRepository,
    legislature: number
): Promise<Result<GroupeStatCohesionLegislatureDTO, "DB_ERROR">> {
    const result = await fromRepository(() => repository.getCohesionParGroupe(legislature));
    if (isErr(result)) return result;

    return ok(mapGroupeStatCohesionHixLegislatureToDTO(result.data));
}
