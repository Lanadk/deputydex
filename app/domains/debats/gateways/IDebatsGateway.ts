import { PaginatedResult } from "@/app/_shared/pagination/paginated-result";
import { DebatDTO } from "@/app/domains/debats/dto/debats.dto";
import { PrisesDeParoleDTO } from "@/app/domains/debats/dto/prises-de-parole.dto";

export interface IDebatsGateway {
    getDebats(legislature: number, params: { q: string; genre: string; mois: string; groupe: string; depute: string; page: number }, signal?: AbortSignal): Promise<PaginatedResult<DebatDTO>>;
    getDeputeDebats(uid: string, legislature: number): Promise<DebatDTO[]>;
    /** Toute la législature, ou un de ses types de débat, par camp et par orateur. */
    getPrisesDeParole(legislature: number, type?: string): Promise<PrisesDeParoleDTO>;
}
