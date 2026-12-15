import { isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { DeputeScoreDTO } from "@/app/domains/deputes/dto/depute-score.dto";
import { IDeputeScoreRepository } from "@/app/domains/deputes/repositories/IDeputeScoreRepository";
import { mapEntityToDeputeScoreComposanteDTO } from "@/app/domains/deputes/mappers/depute-score.mapper";
import { sortComposantesParPoids } from "@/app/domains/deputes/score-composantes";

/**
 * Score d'activité d'un député sur une législature, avec ses thèmes. Sans
 * ligne pour ce député, un score vide (« pas assez de données ») plutôt
 * qu'un NOT_FOUND : la fiche existe, seul le score manque.
 */
export async function getDeputeScoreUseCase(
    repository: IDeputeScoreRepository,
    uid: string,
    legislature: number
): Promise<Result<DeputeScoreDTO, "DB_ERROR">> {
    const [score, themes, preside] = await Promise.all([
        fromRepository(() => repository.getScore(uid, legislature)),
        fromRepository(() => repository.getScoreThemes(uid, legislature)),
        fromRepository(() => repository.aPresideAssemblee(uid, legislature)),
    ]);
    if (isErr(score)) return score;
    if (isErr(themes)) return themes;
    if (isErr(preside)) return preside;
    return ok({
        score: score.data?.score ?? null,
        rang: score.data?.rang ?? null,
        effectif: score.data?.effectif ?? null,
        composantes: sortComposantesParPoids(themes.data.map(mapEntityToDeputeScoreComposanteDTO)),
        presideAssemblee: preside.data,
    });
}
