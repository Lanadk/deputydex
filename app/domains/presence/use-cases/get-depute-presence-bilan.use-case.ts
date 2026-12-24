import { err, isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { IPresenceStatsRepository } from "@/app/domains/presence/repositories/IPresenceStatsRepository";
import { DeputePresenceBilanDTO } from "@/app/domains/presence/dto/depute-presence-bilan.dto";
import { mapDeputePresenceBilanToDTO } from "@/app/domains/presence/mappers/depute-presence-bilan.mapper";

export async function getDeputePresenceBilanUseCase(
    repository: IPresenceStatsRepository,
    acteurUid: string,
    legislature: number
): Promise<Result<DeputePresenceBilanDTO, "NOT_FOUND" | "DB_ERROR">> {
    const result = await fromRepository(() => repository.getDeputeParLegislature(acteurUid, legislature));
    if (isErr(result)) return result;
    const [ligne] = result.data;
    return ligne ? ok(mapDeputePresenceBilanToDTO(ligne)) : err("NOT_FOUND");
}
