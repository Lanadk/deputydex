import { isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { mapEntityToDeputeBadgeDTO } from "@/app/domains/deputes/mappers/depute-badge.mapper";
import { GroupeBadgeDTO } from "@/app/domains/groupes/dto/groupe-badge.dto";
import { IGroupeBadgesRepository } from "@/app/domains/groupes/repositories/IGroupeBadgesRepository";

/** Badges d'un groupe (par son code), sur toutes les législatures couvertes. */
export async function getGroupeBadgesUseCase(
    repository: IGroupeBadgesRepository,
    code: string
): Promise<Result<GroupeBadgeDTO[], "DB_ERROR">> {
    const result = await fromRepository(() => repository.getBadges(code));
    if (isErr(result)) return result;
    return ok(result.data.map(mapEntityToDeputeBadgeDTO));
}
