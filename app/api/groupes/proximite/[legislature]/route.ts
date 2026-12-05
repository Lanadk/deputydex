import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getGroupesProximiteUseCase } from "@/app/domains/groupes/use-cases/get-groupes-proximite.use-case";
import { prismaGroupesStatsRepository } from "@/app/infrastructure/groupes/repositories/prisma-groupes-stats.repository";

export const GET = createReadRoute({
    parseParams: (params: { legislature: string }) => parseLegislatureParams(params),
    run: ({ legislature }) => getGroupesProximiteUseCase(prismaGroupesStatsRepository, legislature),
    cacheKey: ({ legislature }) => ["groupes-proximite", legislature],
});
