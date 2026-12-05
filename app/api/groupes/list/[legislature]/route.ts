import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getGroupesListUseCase } from "@/app/domains/groupes/use-cases/get-groupes-list.use-case";
import { prismaGroupesStatsRepository } from "@/app/infrastructure/groupes/repositories/prisma-groupes-stats.repository";

/**
 * Liste BRUTE des groupes d'une législature — PAS la même chose que
 * `/api/groupes/cards/[legislature]` : NI et les groupes à 0 membre courant
 * (renommés/dissous en cours de législature) sont INCLUS ici, pour un
 * sélecteur "n'importe quel groupe ayant existé" (voir
 * `IGroupesStatsRepository.listGroupesLegislature`). Consommé par
 * `EntityChartLib` dans les thèmes "Chiffres clés" (ex: `participation-presence`).
 */
export const GET = createReadRoute({
    parseParams: (params: { legislature: string }) => parseLegislatureParams(params),
    run: ({ legislature }) => getGroupesListUseCase(prismaGroupesStatsRepository, legislature),
    cacheKey: ({ legislature }) => ["groupes-list", legislature],
});
