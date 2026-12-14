import { isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { GroupeScoreDTO } from "@/app/domains/groupes/dto/groupe-score.dto";
import { IGroupeScoreRepository } from "@/app/domains/groupes/repositories/IGroupeScoreRepository";
import { mapEntityToGroupeScoreComposanteDTO } from "@/app/domains/groupes/mappers/groupe-score.mapper";
import { sortComposantesParPoids } from "@/app/domains/deputes/score-composantes";

/**
 * Score d'activité d'un groupe sur une législature, avec ses thèmes. Les
 * non-inscrits n'ont pas de score : un score vide plutôt qu'un NOT_FOUND,
 * la fiche existe.
 */
export async function getGroupeScoreUseCase(
    repository: IGroupeScoreRepository,
    code: string,
    legislature: number
): Promise<Result<GroupeScoreDTO, "DB_ERROR">> {
    const [score, themes] = await Promise.all([
        fromRepository(() => repository.getScore(code, legislature)),
        fromRepository(() => repository.getScoreThemes(code, legislature)),
    ]);
    if (isErr(score)) return score;
    if (isErr(themes)) return themes;
    return ok({
        score: score.data?.score ?? null,
        rang: score.data?.rang ?? null,
        effectif: score.data?.effectif ?? null,
        composantes: sortComposantesParPoids(themes.data.map(mapEntityToGroupeScoreComposanteDTO)),
    });
}
