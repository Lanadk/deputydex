import { err, isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { IRemunerationRepository } from "@/app/domains/remuneration/repositories/IRemunerationRepository";
import {
    AssembleeRemunerationDTO,
    DeputeParticipationSessionDTO,
    DeputeRemunerationDTO,
    DeputeRemunerationLigneDTO,
    GroupeRemunerationDTO,
    RemunerationSimulationDTO,
} from "@/app/domains/remuneration/dto/remuneration.dto";
import {
    mapEntityToAssembleeRemunerationDTO,
    mapEntityToDeputeParticipationSessionDTO,
    mapEntityToDeputeRemunerationDTO,
    mapEntityToDeputeRemunerationLigneDTO,
    mapEntityToGroupeRemunerationDTO,
    mapEntityToRemunerationSimulationDTO,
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

/** Participation aux votes solennels de chaque député sur chaque session terminée ; sessions dans l'ordre chronologique. */
export async function getParticipationsSessionsUseCase(
    repository: IRemunerationRepository,
    legislature: number
): Promise<Result<{ sessions: string[]; points: DeputeParticipationSessionDTO[] }, "DB_ERROR">> {
    const result = await fromRepository(() => repository.getParticipationsSessions(legislature));
    if (isErr(result)) return result;
    const points = result.data.map(mapEntityToDeputeParticipationSessionDTO);
    return ok({ sessions: sessionsChronologiques(points), points });
}

/** Sessions distinctes des points ; « 2024-2025 » : l'ordre alphabétique est l'ordre chronologique. */
export function sessionsChronologiques(points: { session: string }[]): string[] {
    return Array.from(new Set(points.map((p) => p.session))).sort((a, b) => a.localeCompare(b));
}

/** Simulation de la retenue de l'art. 159 sur tous les scrutins publics. NOT_FOUND : aucune donnée pour la législature. */
export async function getRemunerationSimulationUseCase(
    repository: IRemunerationRepository,
    legislature: number
): Promise<Result<RemunerationSimulationDTO, "NOT_FOUND" | "DB_ERROR">> {
    const result = await fromRepository(() => repository.getSimulation(legislature));
    if (isErr(result)) return result;
    if (!result.data) return err("NOT_FOUND");
    const dto = mapEntityToRemunerationSimulationDTO(result.data);
    return ok({ ...dto, sessions: sessionsChronologiques(dto.points) });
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
