import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getScoreBaremeUseCase } from "@/app/domains/deputes/use-cases/get-score-bareme.use-case";
import { prismaScoreBaremeRepository } from "@/app/infrastructure/deputes/repositories/prisma-score-bareme.repository";

/** GET /api/deputes/score-bareme/[legislature] — percentiles par thème, pour recalculer le score avec un barème choisi. */
export const GET = createReadRoute({
    parseParams: (params: { legislature: string }) => parseLegislatureParams(params),
    run: ({ legislature }) => getScoreBaremeUseCase(prismaScoreBaremeRepository, legislature),
    cacheKey: ({ legislature }) => ["score-bareme", legislature],
});
