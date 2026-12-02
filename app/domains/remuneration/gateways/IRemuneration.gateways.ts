import {
    AssembleeRemunerationDTO,
    DeputeParticipationSessionDTO,
    DeputeRemunerationDTO,
    DeputeRemunerationLigneDTO,
    GroupeRemunerationDTO,
    RemunerationSimulationDTO,
} from "@/app/domains/remuneration/dto/remuneration.dto";

/** Accès client à la rémunération estimée des députés. */
export interface IRemunerationGateways {
    getDeputeRemuneration(uid: string, legislature: number): Promise<DeputeRemunerationDTO>;
    getDeputesRemuneration(legislature: number): Promise<DeputeRemunerationLigneDTO[]>;
    getGroupesRemuneration(legislature: number): Promise<GroupeRemunerationDTO[]>;
    getAssembleeRemuneration(legislature: number): Promise<AssembleeRemunerationDTO>;
    getParticipationsSessions(legislature: number): Promise<{ sessions: string[]; points: DeputeParticipationSessionDTO[] }>;
    getRemunerationSimulation(legislature: number): Promise<RemunerationSimulationDTO>;
}
