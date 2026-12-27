import { resultToResponse } from "@/app/_shared/result-pattern/result-to-response";
import { parseSearchFilters } from "@/app/domains/search/filters/search.filters";
import { searchUseCase } from "@/app/domains/search/use-cases/search.use-case";
import { meilisearchSearchLexiconRepository } from "@/app/infrastructure/search/repositories/meilisearch-search-lexicon.repository";
import { meilisearchSearchRepository } from "@/app/infrastructure/search/repositories/meilisearch-search.repository";
import { prismaDeputeListRepository } from "@/app/infrastructure/deputes/repositories/prisma-depute-list.repository";
import { prismaScrutinDetailRepository } from "@/app/infrastructure/scrutins/repositories/prisma-scrutin-detail.repository";
import { prismaPresenceRankingRepository } from "@/app/infrastructure/search/repositories/prisma-presence-ranking.repository";

/**
 * GET /api/search?q=&page=&sort=&period=&type=&legislature=&answered=&outcome=&group=&deputy=&with=&vote=&literal=
 * — recherche dans les contenus du site.
 *
 * Sans cache serveur, contrairement aux routes de lecture : le texte est libre
 * (une entrée par saisie de visiteur) et le moteur répond déjà en quelques
 * millisecondes, avec un index mis à jour à son propre rythme.
 */
export async function GET(req: Request): Promise<Response> {
    const filters = parseSearchFilters(Object.fromEntries(new URL(req.url).searchParams));
    return resultToResponse(
        await searchUseCase(
            meilisearchSearchRepository,
            meilisearchSearchLexiconRepository,
            prismaPresenceRankingRepository,
            prismaDeputeListRepository,
            filters,
            new Date(),
            prismaScrutinDetailRepository,
        ),
    );
}
