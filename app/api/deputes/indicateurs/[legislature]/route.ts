import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getIndicateursDeputesUseCase } from "@/app/domains/presence/use-cases/get-indicateurs-deputes.use-case";
import { prismaPresenceStatsRepository } from "@/app/infrastructure/presence/repositories/prisma-presence-stats.repository";

/** Indicateurs de présence (global, séance, commission, scrutins) de tous les députés d'une législature. */
export const GET = createReadRoute({
    parseParams: (params: { legislature: string }) => parseLegislatureParams(params),
    run: ({ legislature }) => getIndicateursDeputesUseCase(prismaPresenceStatsRepository, legislature),
    cacheKey: ({ legislature }) => ["deputes-indicateurs", legislature],
});
