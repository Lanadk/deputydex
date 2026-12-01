import { err, isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { IRemunerationRepository } from "@/app/domains/remuneration/repositories/IRemunerationRepository";
import {
    AssembleeRemunerationDTO,
    DeputeRemunerationDTO,
    DeputeRemunerationLigneDTO,
    GroupeRemunerationDTO,
} from "@/app/domains/remuneration/dto/remuneration.dto";
import {
    mapEntityToAssembleeRemunerationDTO,
    mapEntityToDeputeRemunerationDTO,
    mapEntityToDeputeRemunerationLigneDTO,
    mapEntityToGroupeRemunerationDTO,
} from "@/app/domains/remuneration/mappers/remuneration.mapper";
import { sortDeputesRemuneration, sortGroupesRemuneration } from "@/app/domains/remuneration/remuneration-rules";

/** Rémunération estimée d'un député. NOT_FOUND : pas de mandat sur la législature. */
export async function getDeputeRemunerationUseCase(
    repository: IRemunerationRepository,
    uid: string,
    legislature: number
): Promise<Result<DeputeRemunerationDTO, "NOT_FOUND" | "DB_ERROR">> {
    const result = await fromRepository(() => repository.getDepute(uid, legislature));
    if (isErr(result)) return result;
    if (!result.data) return err("NOT_FOUND");
    return ok(mapEntityToDeputeRemunerationDTO(result.data));
}

/** Tous les députés de la législature, du mieux au moins bien payé. */
export async function getDeputesRemunerationUseCase(
    repository: IRemunerationRepository,
    legislature: number
): Promise<Result<DeputeRemunerationLigneDTO[], "DB_ERROR">> {
    const result = await fromRepository(() => repository.getDeputes(legislature));
    if (isErr(result)) return result;
    return ok(sortDeputesRemuneration(result.data.map(mapEntityToDeputeRemunerationLigneDTO)));
}

/** Groupes politiques, du mieux au moins bien payé. */
export async function getGroupesRemunerationUseCase(
    repository: IRemunerationRepository,
    legislature: number
): Promise<Result<GroupeRemunerationDTO[], "DB_ERROR">> {
    const result = await fromRepository(() => repository.getGroupes(legislature));
    if (isErr(result)) return result;
    return ok(sortGroupesRemuneration(result.data.map(mapEntityToGroupeRemunerationDTO)));
}

/** Ensemble de l'Assemblée. NOT_FOUND : aucune donnée pour la législature. */
export async function getAssembleeRemunerationUseCase(
    repository: IRemunerationRepository,
    legislature: number
): Promise<Result<AssembleeRemunerationDTO, "NOT_FOUND" | "DB_ERROR">> {
    const result = await fromRepository(() => repository.getAssemblee(legislature));
    if (isErr(result)) return result;
    if (!result.data) return err("NOT_FOUND");
    return ok(mapEntityToAssembleeRemunerationDTO(result.data));
}
