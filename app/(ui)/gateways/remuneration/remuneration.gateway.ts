import { IRemunerationGateways } from "@/app/domains/remuneration/gateways/IRemuneration.gateways";
import {
    AssembleeRemunerationDTO,
    DeputeParticipationSessionDTO,
    DeputeRemunerationDTO,
    DeputeRemunerationLigneDTO,
    GroupeRemunerationDTO,
    RemunerationSimulationDTO,
} from "@/app/domains/remuneration/dto/remuneration.dto";

async function lire<T>(url: string, erreur: string): Promise<T> {
    const res = await fetch(url);
    if (!res.ok) throw new Error(erreur);
    return res.json();
}

export const remunerationGateway: IRemunerationGateways = {
    getDeputeRemuneration: (uid: string, legislature: number) =>
        lire<DeputeRemunerationDTO>(`/api/deputes/${uid}/remuneration/${legislature}`, "Failed to get depute remuneration"),
    getDeputesRemuneration: (legislature: number) =>
        lire<DeputeRemunerationLigneDTO[]>(`/api/deputes/remuneration/${legislature}`, "Failed to get deputes remuneration"),
    getGroupesRemuneration: (legislature: number) =>
        lire<GroupeRemunerationDTO[]>(`/api/groupes/remuneration/${legislature}`, "Failed to get groupes remuneration"),
    getAssembleeRemuneration: (legislature: number) =>
        lire<AssembleeRemunerationDTO>(`/api/legislatures/${legislature}/remuneration`, "Failed to get assemblee remuneration"),
    getParticipationsSessions: (legislature: number) =>
        lire<{ sessions: string[]; points: DeputeParticipationSessionDTO[] }>(
            `/api/deputes/remuneration/${legislature}/participations`,
            "Failed to get participations sessions"
        ),
    getRemunerationSimulation: (legislature: number) =>
        lire<RemunerationSimulationDTO>(`/api/legislatures/${legislature}/remuneration/simulation`, "Failed to get remuneration simulation"),
};
