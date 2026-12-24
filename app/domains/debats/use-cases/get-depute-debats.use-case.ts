import { isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { IDebatsRepository } from "@/app/domains/debats/repositories/IDebatsRepository";
import { DebatDTO } from "@/app/domains/debats/dto/debats.dto";
import { mapEntityToDebatDTO } from "@/app/domains/debats/mappers/debats.mapper";

/** Du plus récent au plus ancien. */
export function sortDebats(debats: DebatDTO[]): DebatDTO[] {
    return [...debats].sort((a, b) => b.jour.localeCompare(a.jour) || a.id.localeCompare(b.id));
}

export async function getDeputeDebatsUseCase(
    repository: IDebatsRepository,
    uid: string,
    legislature: number
): Promise<Result<DebatDTO[], "DB_ERROR">> {
    const read = await fromRepository(() => repository.getDeputeDebats(uid, legislature));
    if (isErr(read)) return read;
    return ok(sortDebats(read.data.map(mapEntityToDebatDTO)));
}
