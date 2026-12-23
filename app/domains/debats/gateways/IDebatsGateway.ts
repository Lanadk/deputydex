import { PaginatedResult } from "@/app/_shared/pagination/paginated-result";
import { DebatDTO, ParoleDTO } from "@/app/domains/debats/dto/debats.dto";

export interface IDebatsGateway {
    getDebats(legislature: number, params: { q: string; genre: string; page: number }, signal?: AbortSignal): Promise<PaginatedResult<DebatDTO>>;
    getDeputeDebats(uid: string, legislature: number): Promise<DebatDTO[]>;
    getDeputeParoles(uid: string, legislature: number, debatId: string): Promise<ParoleDTO[]>;
}
