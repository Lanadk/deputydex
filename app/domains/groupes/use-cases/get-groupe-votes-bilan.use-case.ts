import { err, isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { GroupeVotesBilanDTO } from "@/app/domains/groupes/dto/groupe-votes-bilan.dto";
import { IGroupeVotesBilanRepository } from "@/app/domains/groupes/repositories/IGroupeVotesBilanRepository";
import { mapEntityToGroupeVotesBilanDTO } from "@/app/domains/groupes/mappers/groupe-votes-bilan.mapper";
import { sortGroupesVotesBilan } from "@/app/domains/groupes/votes-bilan";

/** Bilan des votes d'UN groupe. NOT_FOUND : le groupe n'a pas de ligne sur cette législature. */
export async function getGroupeVotesBilanUseCase(
    repository: IGroupeVotesBilanRepository,
    groupeCode: string,
    legislature: number
): Promise<Result<GroupeVotesBilanDTO, "NOT_FOUND" | "DB_ERROR">> {
    const result = await fromRepository(() => repository.getBilan(groupeCode, legislature));
    if (isErr(result)) return result;
    if (!result.data) return err("NOT_FOUND");
    return ok(mapEntityToGroupeVotesBilanDTO(result.data));
}

/** Bilan des votes de chaque groupe politique, rangés comme dans l'hémicycle. */
export async function getGroupesVotesBilanUseCase(
    repository: IGroupeVotesBilanRepository,
    legislature: number
): Promise<Result<GroupeVotesBilanDTO[], "DB_ERROR">> {
    const result = await fromRepository(() => repository.getBilanParGroupe(legislature));
    if (isErr(result)) return result;
    return ok(sortGroupesVotesBilan(result.data.map(mapEntityToGroupeVotesBilanDTO)));
}
