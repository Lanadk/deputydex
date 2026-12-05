import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getGroupesAgeUseCase } from "@/app/domains/groupes/use-cases/get-groupes-age.use-case";
import { prismaGroupesStatsRepository } from "@/app/infrastructure/groupes/repositories/prisma-groupes-stats.repository";

export const GET = createReadRoute({
    parseParams: (params: { legislature: string }) => parseLegislatureParams(params),
    run: ({ legislature }) => getGroupesAgeUseCase(prismaGroupesStatsRepository, legislature),
    cacheKey: ({ legislature }) => ["groupes-age", legislature],
});
