import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getQuestionsSuiviUseCase } from "@/app/domains/questions/use-cases/get-questions-suivi.use-case";
import { prismaQuestionsReponsesRepository } from "@/app/infrastructure/questions/repositories/prisma-questions-reponses.repository";

/** GET /api/questions/[legislature]/suivi — réponses aux questions écrites : états, délais, ministères. */
export const GET = createReadRoute({
    parseParams: (params: { legislature: string }) => parseLegislatureParams(params),
    run: ({ legislature }) => getQuestionsSuiviUseCase(prismaQuestionsReponsesRepository, legislature),
    cacheKey: ({ legislature }) => ["questions-suivi", legislature],
});
