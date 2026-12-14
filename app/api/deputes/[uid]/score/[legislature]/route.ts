import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getDeputeScoreUseCase } from "@/app/domains/deputes/use-cases/get-depute-score.use-case";
import { prismaDeputeScoreRepository } from "@/app/infrastructure/deputes/repositories/prisma-depute-score.repository";

/** GET /api/deputes/[uid]/score/[legislature] — score d'activité du député et ses thèmes. */
export const GET = createReadRoute({
    parseParams: (params: { uid: string; legislature: string }) => parseLegislatureParams(params),
    run: ({ uid, legislature }) => getDeputeScoreUseCase(prismaDeputeScoreRepository, uid, legislature),
    cacheKey: ({ uid, legislature }) => ["depute-score", uid, legislature],
});
