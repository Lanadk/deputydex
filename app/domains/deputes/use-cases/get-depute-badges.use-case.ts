import { isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { DeputeBadgeDTO } from "@/app/domains/deputes/dto/depute-badge.dto";
import { IDeputeBadgesRepository } from "@/app/domains/deputes/repositories/IDeputeBadgesRepository";
import { mapEntityToDeputeBadgeDTO } from "@/app/domains/deputes/mappers/depute-badge.mapper";

/** Badges d'un député, sur toutes les législatures couvertes. */
export async function getDeputeBadgesUseCase(
    repository: IDeputeBadgesRepository,
    uid: string
): Promise<Result<DeputeBadgeDTO[], "DB_ERROR">> {
    const result = await fromRepository(() => repository.getBadges(uid));
    if (isErr(result)) return result;
    return ok(result.data.map(mapEntityToDeputeBadgeDTO));
}
