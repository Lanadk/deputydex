import { resultToResponse } from "@/app/_shared/result-pattern/result-to-response";
import { parseSearchFilters } from "@/app/domains/search/filters/search.filters";
import { searchUseCase } from "@/app/domains/search/use-cases/search.use-case";
import { meilisearchSearchRepository } from "@/app/infrastructure/search/repositories/meilisearch-search.repository";

/**
 * GET /api/search?q=&page= — recherche dans les contenus du site.
 *
 * Sans cache serveur, contrairement aux routes de lecture : le texte est libre
 * (une entrée par saisie de visiteur) et le moteur répond déjà en quelques
 * millisecondes, avec un index mis à jour à son propre rythme.
 */
export async function GET(req: Request): Promise<Response> {
    const params = new URL(req.url).searchParams;
    const filters = parseSearchFilters({ q: params.get("q"), page: params.get("page") });
    return resultToResponse(await searchUseCase(meilisearchSearchRepository, filters));
}
