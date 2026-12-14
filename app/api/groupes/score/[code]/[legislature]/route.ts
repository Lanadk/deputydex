import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getGroupeScoreUseCase } from "@/app/domains/groupes/use-cases/get-groupe-score.use-case";
import { prismaGroupeScoreRepository } from "@/app/infrastructure/groupes/repositories/prisma-groupe-score.repository";

/** GET /api/groupes/score/[code]/[legislature] — score d'activité du groupe et ses thèmes. */
export const GET = createReadRoute({
    parseParams: (params: { code: string; legislature: string }) => parseLegislatureParams(params),
    run: ({ code, legislature }) => getGroupeScoreUseCase(prismaGroupeScoreRepository, code, legislature),
    cacheKey: ({ code, legislature }) => ["groupe-score", code, legislature],
});
