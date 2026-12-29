import { PaginatedResult } from "@/app/_shared/pagination/paginated-result";
import { DebatDetailDTO, DebatDTO, InterventionDebatDTO } from "@/app/domains/debats/dto/debats.dto";
import { PrisesDeParoleDTO, PrisesDeParoleSeanceDTO } from "@/app/domains/debats/dto/prises-de-parole.dto";

export interface IDebatsGateway {
    getDebats(legislature: number, params: { q: string; genre: string; mois: string; groupe: string; depute: string; page: number }, signal?: AbortSignal): Promise<PaginatedResult<DebatDTO>>;
    getDeputeDebats(uid: string, legislature: number): Promise<DebatDTO[]>;
    /** Toute la législature, ou un de ses types de débat, par camp et par orateur. */
    getPrisesDeParole(legislature: number, type?: string): Promise<PrisesDeParoleDTO>;
    /** Un débat et ses prises de parole ; `null` s'il n'existe pas. */
    findDebat(legislature: number, debatId: string): Promise<DebatDetailDTO | null>;
    /** La parole dans un débat et dans sa séance ; `null` si elle n'est pas encore calculée. */
    findPrisesDeParoleSeance(legislature: number, debatId: string): Promise<PrisesDeParoleSeanceDTO | null>;
    /** Le débat où une intervention a été prononcée ; `null` si elle n'existe pas. */
    findInterventionDebat(id: string): Promise<InterventionDebatDTO | null>;
}
