import { cachedResult } from "@/app/_shared/cache/cached-response";
import { resultToResponse } from "@/app/_shared/result-pattern/result-to-response";
import { getCalculSqlUseCase } from "@/app/domains/datasets/use-cases/get-calcul-sql.use-case";
import { githubCalculSqlRepository } from "@/app/infrastructure/datasets/repositories/github-calcul-sql.repository";

export async function GET(req: Request): Promise<Response> {
    const fichier = new URL(req.url).searchParams.get("fichier") ?? "";
    const lire = () => getCalculSqlUseCase(githubCalculSqlRepository, fichier);
    // SQL lu dans un dossier local (développement) : pas de cache, chaque modification se voit.
    const result = process.env.CALCUL_SQL_DIR ? await lire() : await cachedResult(lire, ["datasets-sql", fichier]);
    return resultToResponse(result, { INVALID_INPUT: "Fichier de calcul inconnu", NOT_FOUND: "Fichier de calcul introuvable" });
}
