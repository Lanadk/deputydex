import { IRemunerationGateway } from "@/app/domains/remuneration/gateways/IRemunerationGateway";
import {
    AssembleeRemunerationDTO,
    DeputeParticipationSessionDTO,
    DeputeRemunerationDTO,
    DeputeRemunerationLigneDTO,
    GroupeRemunerationDTO,
    RemunerationSimulationDTO,
} from "@/app/domains/remuneration/dto/remuneration.dto";
import { getJson } from "@/app/(ui)/_shared/http/get-json";

export const remunerationGateway: IRemunerationGateway = {
    getDeputeRemuneration: (uid: string, legislature: number) =>
        getJson<DeputeRemunerationDTO>(`/api/deputes/${uid}/remuneration/${legislature}`, { errorMessage: "Failed to get depute remuneration" }),
    getDeputesRemuneration: (legislature: number) =>
        getJson<DeputeRemunerationLigneDTO[]>(`/api/deputes/remuneration/${legislature}`, { errorMessage: "Failed to get deputes remuneration" }),
    getGroupesRemuneration: (legislature: number) =>
        getJson<GroupeRemunerationDTO[]>(`/api/groupes/remuneration/${legislature}`, { errorMessage: "Failed to get groupes remuneration" }),
    getAssembleeRemuneration: (legislature: number) =>
        getJson<AssembleeRemunerationDTO>(`/api/legislatures/${legislature}/remuneration`, { errorMessage: "Failed to get assemblee remuneration" }),
    getParticipationsSessions: (legislature: number) =>
        getJson<{ sessions: string[]; points: DeputeParticipationSessionDTO[] }>(
            `/api/deputes/remuneration/${legislature}/participations`,
            { errorMessage: "Failed to get participations sessions" }
        ),
    getRemunerationSimulation: (legislature: number) =>
        getJson<RemunerationSimulationDTO>(`/api/legislatures/${legislature}/remuneration/simulation`, { errorMessage: "Failed to get remuneration simulation" }),
};
